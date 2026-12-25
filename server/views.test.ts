import assert from 'node:assert/strict';
import test from 'node:test';

import { MantineProvider } from '@mantine/core';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

import { createService } from './api.ts';
import type { Snapshot } from '../src/multiplayer/protocol.ts';

test('explainer, teammate and opponent render different views of the same turn', async t => {
    const vite = await createServer({
        server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    });
    t.after(() => vite.close());
    const { Round } = await vite.ssrLoadModule('/src/components/Multiplayer/Round/Round.tsx');
    function render(room: Snapshot | null) {
        assert(room);
        const view = createElement(Round, { room, busy: false, send: () => {} });
        return renderToStaticMarkup(createElement(MantineProvider, { children: view }));
    }

    const service = createService();
    const host = service({ type: 'create', name: 'A', settings: {
        teamCount: 2, seconds: 90, boardSize: 64, stealRounds: false,
    } });
    assert('token' in host && host.room);
    const code = host.room.code;
    const others = ['B', 'C'].map(name => {
        const guest = service({ type: 'join', code, name });
        assert('token' in guest);
        return guest.token;
    });
    function request(token: unknown, type = 'poll') {
        const version = service({ code, token, type: 'poll' }).room?.version;
        return service({ code, type, token, version }).room;
    }
    request(host.token, 'start');
    request(host.token, 'begin');
    const active = request(host.token, 'correct');
    assert(active?.card);
    const privateHtml = render(active);
    assert.match(privateHtml, /word-card/);
    assert.match(privateHtml, /✓ נכון/);
    for (const token of others) {
        const html = render(request(token));
        assert.match(html, /benias-player-token/);
        assert.match(html, /נכונות<br\/><strong>1<\/strong>/);
        assert.doesNotMatch(html, /word-card|✓ נכון|<button/);
    }
});
