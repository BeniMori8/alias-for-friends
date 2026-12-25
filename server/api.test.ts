import assert from 'node:assert/strict';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import test from 'node:test';

import { roomApi } from './api.ts';

const handler = roomApi();

async function post(body: string, contentType = 'application/json') {
    const req = new IncomingMessage(new Socket());
    req.method = 'POST';
    req.url = '/api/rooms';
    req.headers['content-type'] = contentType;
    req.push(Buffer.from(body));
    req.push(null);
    const res = new ServerResponse(req);
    let output = '';
    res.end = (value?: unknown) => {
        output = String(value);
        return res;
    };
    await handler(req, res, () => assert.fail('API fell through to the static handler'));
    assert.equal(res.getHeader('Cache-Control'), 'no-store');
    return { status: res.statusCode, data: JSON.parse(output) };
}

test('HTTP boundary rejects malformed requests and never caches player credentials or cards', async () => {
    assert.equal((await post('bad json')).status, 400);
    assert.equal((await post('[]')).status, 400);
    assert.equal((await post('x'.repeat(3000))).status, 413);
    assert.equal((await post('{}', 'text/plain')).status, 415);
    const { data, status } = await post(JSON.stringify({
        type: 'create', name: 'בן', settings: { teamCount: 2, boardSize: 64, seconds: 90, stealRounds: false },
    }));
    assert.equal(status, 200);
    const { code } = data.room;
    const poll = await post(JSON.stringify({ type: 'poll', code, token: data.token }));
    assert.equal(poll.status, 200);
    assert.deepEqual(poll.data, { room: data.room });
    assert.equal((await post(JSON.stringify({ type: 'poll', code, token: 'fake' }))).status, 401);
});

test('Firebase production sites can reach Render, unrelated sites cannot read room responses', async () => {
    const { roomEndpoint } = await import('../src/multiplayer/protocol.ts');
    const production = ['https://benias-82492.web.app', 'https://benias-82492.firebaseapp.com'];
    const render = 'https://benias.onrender.com';
    for (const origin of [...production, render, 'https://benias-82492.web.app.example.com', 'http://localhost:5173']) {
        const allowed = production.includes(origin);
        assert.equal(roomEndpoint(origin), (allowed ? render : '') + '/api/rooms');
        for (const method of ['OPTIONS', 'GET', 'POST']) {
            const req = new IncomingMessage(new Socket());
            req.url = '/api/rooms';
            req.method = method;
            req.headers.origin = origin;
            req.headers['content-type'] = 'application/json';
            req.push(Buffer.from('{}'));
            req.push(null);
            const res = new ServerResponse(req);
            res.end = () => res;
            await handler(req, res, () => assert.fail('unexpected fallthrough'));
            assert.equal(res.getHeader('Access-Control-Allow-Origin'), allowed ? origin : undefined);
            assert.equal(res.getHeader('Vary'), 'Origin');
            if (method === 'OPTIONS' && allowed) {
                assert.equal(res.statusCode, 204);
                assert.equal(res.getHeader('Access-Control-Allow-Headers'), 'Content-Type');
                assert.equal(res.getHeader('Access-Control-Allow-Methods'), 'GET, POST');
            }
        }
    }
});
