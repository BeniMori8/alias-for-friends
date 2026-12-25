import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BENIAS_CARDS } from '../src/consts/BeniasCards.ts';

test('each board position has a distinct Hebrew prompt on every card', () => {
    const words = new Set<string>();
    for (const card of BENIAS_CARDS) {
        assert.equal(card.length, 8);
        for (const word of card) {
            assert.match(word, /^[א-ת]+(?:[ ׳״־][א-ת]+)*[׳]?$/u);
            assert.ok(!words.has(word), `Duplicate prompt: ${word}`);
            words.add(word);
        }
    }
    assert.ok(words.size >= 2200);
});
