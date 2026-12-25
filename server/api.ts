import { randomInt } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

import { CODE_LENGTH, isFirebaseOrigin, ROOM_PATH } from '../src/multiplayer/protocol.ts';
import { Room } from './room.ts';
import { check, object, RoomError, settings } from './validation.ts';

const MAX_ROOMS = 500;
const ROOM_TTL_MS = 2 * 60 * 60 * 1000;
const SWEEP_MS = 60_000;
const BODY_LIMIT = 2048;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeCode() {
    return Array.from({ length: CODE_LENGTH }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join('');
}

export function createService() {
    const rooms = new Map<string, Room>();
    let lastSweep = 0;
    return (body: unknown, now = Date.now()) => {
        const action = object(body);
        if (now - lastSweep >= SWEEP_MS) {
            for (const [code, room] of rooms) {
                if (now - room.lastSeen >= ROOM_TTL_MS) rooms.delete(code);
            }
            lastSweep = now;
        }
        if (action.type === 'create') {
            check(rooms.size < MAX_ROOMS, 'השרת עמוס, נסו שוב מאוחר יותר', 503);
            let code = makeCode();
            while (rooms.has(code)) code = makeCode();
            const room = new Room(code, settings(action.settings), now);
            const result = room.join(action.name, now);
            rooms.set(code, room);
            return result;
        }

        check(typeof action.code === 'string');
        const code = action.code.trim().toUpperCase();
        const room = rooms.get(code);
        check(room && now - room.lastSeen < ROOM_TTL_MS, 'החדר לא נמצא או נסגר', 404);
        room.sync(now);
        if (room.empty) {
            rooms.delete(code);
            throw new RoomError('החדר נסגר', 404);
        }
        if (action.type === 'join') return room.join(action.name, now);
        const result = room.request(action, now);
        if (room.empty) rooms.delete(code);
        return result;
    };
}

async function readBody(request: IncomingMessage) {
    check(request.headers['content-type']?.split(';')[0] === 'application/json', 'נדרש JSON', 415);
    const buffers: Buffer[] = [];
    let size = 0;
    for await (const chunk of request) {
        size += chunk.length;
        check(size <= BODY_LIMIT, 'בקשה גדולה מדי', 413);
        buffers.push(chunk);
    }
    try {
        return JSON.parse(Buffer.concat(buffers).toString()) as unknown;
    } catch {
        throw new RoomError('בקשה לא תקינה');
    }
}

export function roomApi() {
    const service = createService();
    return async (request: IncomingMessage, response: ServerResponse, next: () => void) => {
        if (request.url !== ROOM_PATH) return next();
        response.setHeader('Cache-Control', 'no-store');
        response.setHeader('Vary', 'Origin');
        const origin = request.headers.origin;
        if (isFirebaseOrigin(origin)) {
            response.setHeader('Access-Control-Allow-Origin', origin);
            if (request.method === 'OPTIONS') {
                response.setHeader('Access-Control-Allow-Methods', 'GET, POST');
                response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
                response.setHeader('Access-Control-Max-Age', '600');
                response.statusCode = 204;
                return response.end();
            }
        }
        response.setHeader('Content-Type', 'application/json; charset=utf-8');
        try {
            if (request.method === 'GET') return response.end('{"multiplayer":true}');
            check(request.method === 'POST', 'פעולה לא נתמכת', 405);
            const body = await readBody(request);
            response.end(JSON.stringify(service(body)));
        } catch (error) {
            const failure = error instanceof RoomError ? error : new RoomError('שגיאת שרת', 500);
            response.statusCode = failure.status;
            response.end(JSON.stringify({ error: failure.message }));
        }
    };
}
