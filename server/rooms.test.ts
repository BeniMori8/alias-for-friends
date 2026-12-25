import assert from 'node:assert/strict';
import test from 'node:test';

import { createService } from './api.ts';
import type { Settings } from '../src/multiplayer/protocol.ts';

const defaults: Settings = { teamCount: 2, seconds: 10, boardSize: 48, stealRounds: false };

function setup(settings = defaults) {
    const service = createService();
    let now = 0;
    function enter(action: object) {
        const result = service(action, now);
        assert('token' in result && typeof result.token === 'string' && result.room);
        return { token: result.token, room: result.room };
    }
    const host = enter({ type: 'create', name: 'Ben', settings });
    const code = host.room.code;
    function join(name: string) {
        return enter({ type: 'join', code, name }).token;
    }
    function poll(token: string) {
        const { room } = service({ token, code, type: 'poll' }, now);
        assert(room);
        return room;
    }
    function act(token: string, type: string, team?: unknown, version = poll(token).version) {
        const { room } = service({ token, code, type, team, version }, now);
        assert(room);
        return room;
    }
    function leave(token: string) {
        service({ token, code, type: 'leave' }, now);
    }
    return { service, host: host.token, code, join, poll, act, leave, tick: (ms = 10000) => { now += ms; } };
}

test('requires a host and an occupied seat per team, and locks the roster', () => {
    const { host, join, act, poll } = setup();
    assert.throws(() => act(host, 'start'), { status: 409 });
    assert.throws(() => join(' ben '), { status: 409 });
    const guest = join('Guest');
    assert.throws(() => act(guest, 'start'), { status: 403 });
    act(guest, 'team', 0);
    assert.throws(() => act(host, 'start'), { status: 409 });
    act(guest, 'team', 1);
    const ready = act(host, 'start');
    assert.equal(ready.explainer, 'Ben');
    assert(!ready.card);
    assert.throws(() => join('Late'), { status: 409 });
    assert.throws(() => act(guest, 'team', 0), { status: 403 });
    assert.throws(() => poll('Ben'), { status: 401 });
});

test('caps both switching and joining at four per team', () => {
    const { host, join, act, poll } = setup();
    const guest = join('Guest');
    for (let i = 2; i < 7; i++) join('P' + i);
    assert.throws(() => act(guest, 'team', 0), { status: 409 });
    join('Eighth');
    assert.throws(() => join('Ninth'), { status: 409 });
    const players = poll(host).players;
    for (const id of [0, 1]) assert.equal(players.filter(p => p.team === id).length, 4);
});

test('two players share live counts and board, only the explainer sees and scores cards', () => {
    const { host, join, act, poll, tick } = setup();
    const guest = join('Guest');
    act(host, 'start');
    assert.throws(() => act(guest, 'begin'), { status: 403 });
    const first = act(host, 'begin');
    assert.equal(first.card?.words.length, 8);
    assert.deepEqual(poll(host), first);
    assert.throws(() => act(guest, 'correct'), { status: 403 });
    act(host, 'correct');
    assert.throws(() => act(host, 'correct', undefined, first.version), { status: 409 });
    act(host, 'skip');
    act(host, 'correct');
    tick(4000);
    const view = poll(guest);
    assert(!('card' in view));
    assert(!JSON.stringify(view).includes(host));
    assert.equal(view.correct, 2);
    assert.equal(view.skipped, 1);
    assert.equal(view.remainingSeconds, 6);
    tick(6000);
    assert.throws(() => act(host, 'correct', undefined, view.version), { status: 409 });
    assert.equal(poll(host).phase, 'last');
    assert(!poll(guest).card);
    assert.throws(() => act(guest, 'award', 1), { status: 403 });
    assert.throws(() => act(host, 'award', '1'), { status: 400 });
    const next = act(host, 'award', 1);
    assert.deepEqual(next.teams.map(t => t.position), [1, 1]);
    assert.equal(next.explainer, 'Guest');
    assert.equal(act(guest, 'begin').card?.highlighted, 1);
    assert(!poll(host).card);
    assert.throws(() => act(host, 'skip'), { status: 403 });
});

test('teammates watch, then rotate independently on each team', () => {
    const { host, join, act, poll, tick } = setup();
    const seats = [host, join('B'), join('C'), join('D')];
    act(host, 'start');
    for (const speaker of [...seats, host]) {
        act(speaker, 'begin');
        act(speaker, 'correct');
        for (const token of seats) {
            assert.equal(poll(token).correct, 1);
            assert.equal(Boolean(poll(token).card), token === speaker);
            if (token !== speaker) assert.throws(() => act(token, 'correct'), { status: 403 });
        }
        tick();
        act(speaker, 'award', null);
    }
});

test('steal cell plays five untimed private cards and moves the winning teams', () => {
    const { host, join, act, poll, tick } = setup({ ...defaults, stealRounds: true });
    const guest = join('Guest');
    act(host, 'start');
    act(host, 'begin');
    for (let i = 0; i < 10; i++) act(host, 'correct');
    tick();
    act(host, 'award', null);
    act(guest, 'begin');
    act(guest, 'skip');
    tick();
    assert.equal(act(guest, 'award', null).teams[1].position, 0);
    act(host, 'begin');
    tick(12000);
    for (const team of [1, 0, null, 1, 1]) {
        assert.equal(poll(host).phase, 'steal');
        assert(!poll(guest).card);
        act(host, 'award', team);
    }
    assert.deepEqual(poll(guest).teams.map(t => t.position), [11, 3]);
    assert.equal(poll(host).phase, 'ready');
});

test('victory clamps the board and ends scoring', () => {
    const { host, join, act, poll, tick } = setup();
    const guest = join('Guest');
    act(host, 'start');
    act(host, 'begin');
    for (let i = 0; i < 50; i++) act(host, 'correct');
    tick();
    act(host, 'award', 1);
    const view = poll(guest);
    assert.equal(view.winner, 0);
    assert.equal(view.phase, 'won');
    assert.deepEqual(view.teams.map(t => t.position), [47, 0]);
    assert(!poll(host).card);
    assert.throws(() => act(host, 'begin'), { status: 403 });
});

test('host transfer, disconnect, reconnect and expiry', () => {
    const { host, join, leave, act, poll, tick } = setup();
    const guest = join('B');
    const replacement = join('C');
    leave(host);
    assert.equal(poll(guest).host, 'B');
    act(guest, 'start');
    act(replacement, 'begin');
    tick(20000);
    poll(guest);
    tick(11000);
    assert.equal(poll(guest).explainer, null);
    assert.equal(poll(replacement).explainer, 'B');
    assert(!poll(replacement).card);
    tick(7200000);
    assert.throws(() => poll(guest), { status: 404 });
});

test('rejects invalid input, ignores injected state and isolates rooms', () => {
    assert.throws(() => setup({ ...defaults, teamCount: 1 }), { status: 400 });
    assert.throws(() => setup({ ...defaults, boardSize: 999 }), { status: 400 });
    const { service, code, poll, host } = setup();
    const other = service({ type: 'create', settings: { ...defaults, secret: true }, name: 'Ben' }, 0);
    assert('token' in other && typeof other.token === 'string' && other.room);
    assert(!('secret' in other.room));
    const token = other.token;
    assert.throws(() => poll(token), { status: 401 });
    assert.throws(() => service({ type: 'poll', code }, 0), { status: 401 });
    assert.equal(poll(host).players.length, 1);
});

test('leaving mid-turn hands off without sharing a card, and an unplayable room closes', () => {
    const { host, join, act, poll, leave } = setup();
    const guest = join('B');
    const teammate = join('C');
    act(host, 'start');
    act(host, 'begin');
    act(host, 'correct');
    leave(host);
    assert.throws(() => poll(host), { status: 401 });
    assert.equal(poll(guest).teams[0].position, 1);
    assert.equal(poll(guest).explainer, 'B');
    assert(!poll(teammate).card);
    leave(guest);
    assert.throws(() => poll(teammate), { status: 404 });
});

test('a forfeited third team cannot be awarded a point', () => {
    const { host, join, act, poll, leave, tick } = setup({ ...defaults, teamCount: 3 });
    join('B');
    const third = join('C');
    act(host, 'start');
    act(host, 'begin');
    tick();
    leave(third);
    assert.throws(() => act(host, 'award', 2), { status: 409 });
    act(host, 'award', 1);
    assert.deepEqual(poll(host).teams.map(t => t.position), [0, 1, 0]);
});

test('the last player leaving forfeits even a winning unsettled score', () => {
    const { host, join, act, poll, leave } = setup({ ...defaults, teamCount: 3 });
    const second = join('B');
    join('C');
    act(host, 'start');
    act(host, 'begin');
    for (let step = 1; step < defaults.boardSize; step++) act(host, 'correct');
    leave(host);
    const room = poll(second);
    assert.equal(room.winner, null);
    assert.equal(room.teams[0].position, 0);
    assert.equal(room.phase, 'ready');
    assert.equal(room.explainer, 'B');
});
