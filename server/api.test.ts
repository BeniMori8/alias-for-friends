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
