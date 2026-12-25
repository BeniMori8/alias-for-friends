import { randomUUID } from 'node:crypto';

import { TEAM_LIMIT, type Player, type Settings, type Snapshot } from '../src/multiplayer/protocol.ts';
import { Game } from './game.ts';
import { check, playerName, teamId } from './validation.ts';

const OFFLINE_MS = 30_000;
interface Member extends Player {
    token: string;
    seen: number;
    lastTurn: number;
}

export class Room {
    readonly code: string;
    private game: Game;
    private members: Member[] = [];
    private host?: Member;
    private speaker?: Member;
    private version = 0;
    lastSeen: number;

    constructor(code: string, settings: Settings, now: number) {
        this.code = code;
        this.game = new Game(settings);
        this.lastSeen = now;
    }

    get empty() {
        return !this.members.length;
    }

    private size(id: number) {
        return this.members.filter(player => player.team === id).length;
    }

    join(input: unknown, now: number) {
        const name = playerName(input);
        check(this.game.phase === 'lobby', 'המשחק כבר התחיל', 409);
        check(!this.members.some(p => p.name.toLowerCase() === name.toLowerCase()), 'השם כבר בשימוש', 409);
        const sizes = this.game.teams.map(t => this.size(t.id));
        const smallest = Math.min(...sizes);
        check(smallest < TEAM_LIMIT, 'החדר מלא', 409);
        const member = {
            token: randomUUID(), name, team: sizes.indexOf(smallest), online: true, seen: now, lastTurn: 0,
        };
        this.lastSeen = now;
        this.members.push(member);
        this.host ??= member;
        this.version++;
        return { token: member.token, room: this.view(member, now) };
    }

    private onlineTeams() {
        return new Set(this.members.filter(p => p.online).map(p => p.team));
    }

    private selectSpeaker() {
        const game = this.game;
        if (game.phase !== 'ready') return;
        const online = this.onlineTeams();
        if (online.size < 2) {
            this.speaker = undefined;
            return;
        }
        while (!online.has(game.activeTeam)) {
            game.activeTeam = (game.activeTeam + 1) % game.teams.length;
        }
        this.speaker = this.members.filter(p => p.online && p.team === game.activeTeam)
            .sort((a, b) => a.lastTurn - b.lastTurn)[0];
    }

    private reconcile() {
        if (!this.host?.online) this.host = this.members.find(p => p.online);
        if (this.speaker && !this.speaker.online && this.game.phase !== 'ready') {
            this.game.finish();
            this.speaker = undefined;
        }
        this.selectSpeaker();
    }

    sync(now: number) {
        let changed = this.game.expire(now);
        for (const member of this.members) {
            if (member.online && now - member.seen >= OFFLINE_MS) {
                member.online = false;
                changed = true;
            }
        }
        if (this.game.phase === 'lobby') this.members = this.members.filter(p => p.online);
        if (changed) {
            this.reconcile();
            this.version++;
        }
    }

    request(action: Record<string, unknown>, now: number) {
        const actor = this.members.find(p => p.token === action.token);
        check(actor, 'החיבור לחדר הסתיים', 401);
        actor.seen = this.lastSeen = now;
        if (!actor.online) {
            actor.online = true;
            this.reconcile();
            this.version++;
        }
        if (action.type === 'leave') {
            actor.online = false;
            this.members = this.members.filter(p => p !== actor);
            if (!this.size(actor.team)) this.game.forfeit(actor.team);
            // An explicit exit is final. A disconnected player, in contrast,
            // retains a seat and can resume with the same token.
            if (this.game.phase !== 'lobby' && this.game.phase !== 'won'
                && new Set(this.members.map(player => player.team)).size < 2) {
                this.members = [];
            }
            if (!this.empty) this.reconcile();
            this.version++;
            return { room: null };
        }
        if (action.type !== 'poll') {
            check(action.version === this.version, 'המשחק התעדכן, נסו שוב', 409);
            this.act(actor, action, now);
            this.version++;
        }
        return { room: this.view(actor, now) };
    }

    private act(actor: Member, action: Record<string, unknown>, now: number) {
        const game = this.game;
        if (game.phase === 'lobby') {
            if (action.type === 'team') {
                const id = teamId(action.team, game.teams.length);
                check(this.size(id) < TEAM_LIMIT, 'הקבוצה מלאה', 409);
                actor.team = id;
                return;
            }
            check(action.type === 'start' && actor === this.host, 'רק מנהל החדר יכול להתחיל', 403);
            check(this.onlineTeams().size === game.teams.length, 'צריך לפחות שחקן אחד בכל קבוצה', 409);
            game.phase = 'ready';
        } else {
            check(actor === this.speaker, 'זה לא התור שלך', 403);
            if (action.type === 'award' && action.team !== null) {
                const id = teamId(action.team, game.teams.length);
                check(this.size(id) > 0, 'הקבוצה עזבה את המשחק', 409);
            }
            game.play(action, now);
            if (action.type === 'begin') actor.lastTurn = this.version;
        }
        if (game.phase === 'ready' || game.phase === 'won') {
            this.speaker = undefined;
            this.selectSpeaker();
        }
    }

    private view(actor: Member, now: number): Snapshot {
        const game = this.game;
        const card = actor === this.speaker ? game.card() : undefined;
        return {
            ...game.settings, code: this.code, version: this.version, me: actor.name,
            players: this.members.map(({ name, team, online }) => ({ name, team, online })),
            host: this.host?.name ?? '', teams: game.teams.map(t => ({ ...t })),
            phase: game.phase, activeTeam: game.activeTeam, explainer: this.speaker?.name ?? null,
            correct: game.correct, skipped: game.skipped, remainingSeconds: game.secondsLeft(now),
            winner: game.winner, ...(card && { card }),
        };
    }
}
