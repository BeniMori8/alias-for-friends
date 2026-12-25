import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MantineProvider } from '@mantine/core';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());

const root = '/src/components/Multiplayer';
const { Multiplayer } = await vite.ssrLoadModule(`${root}/Multiplayer.tsx`);
const { Lobby } = await vite.ssrLoadModule(`${root}/Lobby/Lobby.tsx`);
const { Round } = await vite.ssrLoadModule(`${root}/Round/Round.tsx`);

const players = [
    { name: 'Dan', team: 0, online: true },
    { name: 'Noa', team: 1, online: true },
    { name: 'Ron', team: 0, online: true },
];
const snapshot = {
    players, code: 'ABCD23', host: 'Dan', me: 'Dan', explainer: 'Dan', activeTeam: 0, winner: null,
    teamCount: 2, seconds: 90, boardSize: 64, stealRounds: true, version: 1,
    teams: [
        { id: 0, name: 'צהוב', color: '#ffd700', position: 0 },
        { id: 1, name: 'כחול', color: '#228be6', position: 8 },
    ],
    phase: 'playing', correct: 2, skipped: 1, remainingSeconds: 35,
    card: { words: ['סוד', 'מפתח'], highlighted: 0 },
};

function render(component, changes = {}, busy = false) {
    const view = createElement(component, { room: { ...snapshot, ...changes }, busy });
    return renderToStaticMarkup(createElement(MantineProvider, null, createElement(MemoryRouter, null, view)));
}

function buttons(html) {
    return [...html.matchAll(/<button([^>]*)>(.*?)<\/button>/gs)].map(([, attrs, body]) => ({
        disabled: attrs.includes(' disabled='),
        label: body.replace(/<[^>]+>/g, ''),
    }));
}

test('entry starts in Hebrew RTL with the default settings and requires a name', () => {
    const html = render(Multiplayer);
    assert.match(html, /dir="rtl" lang="he"/);
    assert.match(html, /value="90"/);
    assert.match(html, /value="64"/);
    assert.ok(buttons(html).find(button => button.label === 'יצירת חדר')?.disabled);
});

test('only the host can start, with an online player on every team', () => {
    const start = changes => buttons(render(Lobby, changes)).find(button => button.label === 'התחלת המשחק');
    assert.equal(start({}).disabled, false);
    assert.equal(start({ me: 'Noa' }), undefined);
    assert.equal(start({ players: players.map(p => ({ ...p, online: p.team === 0 })) }).disabled, true);
});

test('a full team cannot receive another player', () => {
    const members = [...players, ...['Ann', 'Lee'].map(name => ({ name, team: 0, online: true }))];
    const actions = buttons(render(Lobby, { me: 'Noa', players: members }));
    assert.ok(actions.find(button => button.label === 'הקבוצה מלאה')?.disabled);
});

test('only the explainer can begin and no one sees a card before that', () => {
    const ready = render(Round, { phase: 'ready' });
    assert.match(ready, /התחלת התור/);
    assert.doesNotMatch(ready, /סוד/);
    assert.equal(buttons(render(Round, { phase: 'ready', me: 'Ron' })).length, 0);
});

test('teammates and opponents see live stats and the board even if a card is present', () => {
    for (const me of ['Ron', 'Noa']) {
        for (const phase of ['playing', 'last', 'steal']) {
            const html = render(Round, { me, phase });
            assert.match(html, /benias-board-surface/);
            assert.match(html, /נכונות<br\/><strong>2/);
            assert.match(html, /דילוגים<br\/><strong>1/);
            assert.match(html, phase === 'steal' ? /4 מתוך 5/ : /<strong>35/);
            assert.doesNotMatch(html, /סוד|מפתח|<button/);
        }
    }
});

test('the explainer gets a highlighted word and phase-specific actions', () => {
    const html = render(Round);
    assert.match(html, /aria-current="true"><span>1<\/span>סוד/);
    assert.deepEqual(buttons(html).map(b => b.label), ['✓ נכון', 'דילוג']);
    assert.ok(buttons(render(Round, {}, true)).every(b => b.disabled));
    for (const phase of ['last', 'steal']) {
        const actions = buttons(render(Round, { phase })).map(b => b.label);
        assert.deepEqual(actions.slice(0, 2), ['צהוב', 'כחול']);
        assert.match(actions[2], /אף קבוצה/);
    }
});

test('team zero can win', () => {
    const html = render(Round, { phase: 'won', winner: 0, explainer: null });
    assert.match(html, /צהוב ניצחה/);
    assert.doesNotMatch(html, /סוד|<button/);
});

test('forfeited teams have no award button', () => {
    const html = render(Round, {
        phase: 'last',
        teams: [...snapshot.teams, { id: 2, name: 'ירוק', color: '#40c057', position: 0 }],
    });
    assert.doesNotMatch(html, /ירוק/);
});

test('the live board tells the current team to guess without revealing the target', () => {
    const teammate = render(Round, { me: 'Ron' });
    const opponent = render(Round, { me: 'Noa' });
    assert.match(teammate, /הקבוצה שלכם מנחשת!/);
    assert.match(opponent, /הקבוצה היריבה מנחשת/);
    for (const html of [teammate, opponent]) {
        assert.match(html, /aria-label="מיקום הקבוצות בלוח"/);
        assert.doesNotMatch(html, /סוד|מפתח|<button/);
    }
});

test('a disconnected explainer and a missing card have meaningful waiting states', () => {
    const waiting = render(Round, { phase: 'ready', explainer: null });
    assert.match(waiting, /מחכים לשחקנים מחוברים/);
    assert.doesNotMatch(waiting, /סוד|מפתח|<button/);
    const missing = render(Round, { card: undefined });
    assert.match(missing, /מחכים לקלף/);
    assert.doesNotMatch(missing, /<button/);
});
