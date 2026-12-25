import { randomInt } from 'node:crypto';

import { isStealCell } from '../src/components/BeniasBoard/types.ts';
import { PRESET_COLORS, STEAL_ROUND_CARD_COUNT } from '../src/components/settings/settings.constants.ts';
import { BENIAS_CARDS } from '../src/consts/BeniasCards.ts';
import type { Settings, Snapshot } from '../src/multiplayer/protocol.ts';
import { check, teamId, RoomError } from './validation.ts';

const SECOND_MS = 1000;

export class Game {
    readonly settings: Settings;
    readonly teams: Snapshot['teams'];
    phase: Snapshot['phase'] = 'lobby';
    activeTeam = 0;
    winner: number | null = null;
    correct = 0;
    skipped = 0;
    private deadline = 0;
    private cardIndex = -1;
    private awards: number[] = [];

    constructor(settings: Settings) {
        this.settings = settings;
        this.teams = Array.from({ length: settings.teamCount }, (_, id) => ({
            id, name: 'קבוצה ' + (id + 1), color: PRESET_COLORS[id], position: 0,
        }));
    }

    private draw() {
        // A repeat would make it look like the previous answer was lost.
        const count = BENIAS_CARDS.length;
        this.cardIndex = this.cardIndex < 0 ? randomInt(count) : (this.cardIndex + 1 + randomInt(count - 1)) % count;
    }

    card() {
        if (this.phase !== 'playing' && this.phase !== 'last' && this.phase !== 'steal') return;
        const words = BENIAS_CARDS[this.cardIndex];
        return { words, highlighted: this.teams[this.activeTeam].position % words.length };
    }

    secondsLeft(now: number) {
        if (this.phase === 'ready') return this.settings.seconds;
        return Math.max(0, Math.ceil((this.deadline - now) / SECOND_MS));
    }

    expire(now: number) {
        if (this.phase !== 'playing' || now < this.deadline) return false;
        this.phase = 'last';
        return true;
    }

    play(action: Record<string, unknown>, now: number) {
        if (this.phase === 'ready' && action.type === 'begin') {
            const { boardSize, seconds, stealRounds } = this.settings;
            const steal = stealRounds && isStealCell(this.teams[this.activeTeam].position, boardSize);
            this.phase = steal ? 'steal' : 'playing';
            this.deadline = steal ? 0 : now + seconds * SECOND_MS;
        } else if (this.phase === 'playing' && (action.type === 'correct' || action.type === 'skip')) {
            if (action.type === 'correct') this.correct++;
            else this.skipped++;
        } else if ((this.phase === 'last' || this.phase === 'steal') && action.type === 'award') {
            if (action.team !== null) this.awards.push(teamId(action.team, this.teams.length));
            if (this.phase === 'last') return this.finish();
            if (action.team === null) this.skipped++;
            else this.correct++;
            if (this.correct + this.skipped === STEAL_ROUND_CARD_COUNT) return this.finish();
        } else {
            throw new RoomError('הפעולה לא זמינה כרגע', 409);
        }
        this.draw();
    }

    forfeit(team: number) {
        // A pending steal must not move a team after its final player leaves.
        this.awards = this.awards.filter(id => id !== team);
        if (this.activeTeam === team && this.phase !== 'won') {
            this.correct = this.skipped = 0;
        }
    }

    private move(id: number, points: number) {
        const team = this.teams[id];
        const end = this.settings.boardSize - 1;
        team.position = Math.max(0, Math.min(team.position + points, end));
        if (team.position === end) {
            this.winner = id;
            this.phase = 'won';
        }
    }

    finish() {
        check(this.phase !== 'won' && this.phase !== 'lobby');
        if (this.phase !== 'steal') this.move(this.activeTeam, this.correct - this.skipped);
        for (const team of this.awards) {
            if (this.winner !== null) break;
            this.move(team, 1);
        }
        if (this.winner !== null) return;
        this.activeTeam = (this.activeTeam + 1) % this.teams.length;
        this.phase = 'ready';
        this.correct = this.skipped = this.deadline = 0;
        this.awards = [];
    }
}
