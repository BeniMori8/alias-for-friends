import {
    MAX_BOARD_SIZE, MAX_ROUND_DURATION, MAX_TEAMS,
    MIN_BOARD_SIZE, MIN_ROUND_DURATION, MIN_TEAMS,
} from '../src/components/settings/settings.constants.ts';
import { NAME_LIMIT, type Settings } from '../src/multiplayer/protocol.ts';

export class RoomError extends Error {
    status: number;

    constructor(message: string, status = 400) {
        super(message);
        this.status = status;
    }
}

export function check(condition: unknown, message = 'בקשה לא תקינה', status = 400): asserts condition {
    if (!condition) throw new RoomError(message, status);
}

export function object(value: unknown): Record<string, unknown> {
    check(value && typeof value === 'object' && !Array.isArray(value));
    return value as Record<string, unknown>;
}

function integer(value: unknown, min: number, max: number) {
    check(typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max);
    return value;
}

export function teamId(value: unknown, count: number) {
    return integer(value, 0, count - 1);
}

export function settings(input: unknown): Settings {
    const value = object(input);
    check(typeof value.stealRounds === 'boolean');
    return {
        teamCount: integer(value.teamCount, MIN_TEAMS, MAX_TEAMS),
        seconds: integer(value.seconds, MIN_ROUND_DURATION, MAX_ROUND_DURATION),
        boardSize: integer(value.boardSize, MIN_BOARD_SIZE, MAX_BOARD_SIZE),
        stealRounds: value.stealRounds,
    };
}

export function playerName(input: unknown) {
    check(typeof input === 'string');
    const name = input.normalize().trim().replace(/\s+/gu, ' ');
    check(name && name.length <= NAME_LIMIT && !/\p{C}/u.test(name), 'שם לא תקין');
    return name;
}
