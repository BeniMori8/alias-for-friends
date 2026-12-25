export const TEAM_LIMIT = 4;
export const NAME_LIMIT = 20;
export const CODE_LENGTH = 6;

export interface Settings {
    teamCount: number;
    boardSize: number;
    seconds: number;
    stealRounds: boolean;
}

export type Entry =
    | { type: 'create'; name: string; settings: Settings }
    | { type: 'join'; name: string; code: string };

export type Command =
    | { type: 'team'; team: number }
    | { type: 'start' | 'begin' | 'correct' | 'skip' | 'leave' }
    | { type: 'award'; team: number | null };

export interface Player {
    name: string;
    team: number;
    online: boolean;
}

export interface Snapshot extends Settings {
    code: string;
    version: number;
    me: string;
    host: string;
    players: Player[];
    teams: { id: number; name: string; color: string; position: number }[];
    phase: 'lobby' | 'ready' | 'playing' | 'last' | 'steal' | 'won';
    activeTeam: number;
    explainer: string | null;
    correct: number;
    skipped: number;
    remainingSeconds: number;
    winner: number | null;
    card?: { words: readonly string[]; highlighted: number };
}

export const ROOM_PATH = '/api/rooms';

const FIREBASE_ORIGINS = [
    'https://benias-82492.web.app',
    'https://benias-82492.firebaseapp.com',
];

export function isFirebaseOrigin(origin?: string): origin is string {
    return typeof origin === 'string' && FIREBASE_ORIGINS.includes(origin);
}

export function roomEndpoint(origin?: string) {
    return isFirebaseOrigin(origin) ? 'https://benias.onrender.com' + ROOM_PATH : ROOM_PATH;
}
