import { useEffect, useRef, useState } from 'react';

import { roomEndpoint, type Command, type Entry, type Snapshot } from './protocol';

const STORAGE_KEY = 'benias.room';
const POLL_MS = 650;
const TIMEOUT_MS = 5000;
const CONNECTION_ERROR = 'החיבור לשרת נקטע. מנסים להתחבר מחדש…';

interface Session {
    token: string;
    code: string;
}

interface Reply {
    room: Snapshot | null;
    token?: string;
    error?: string;
}

function restore(): Session | null {
    try {
        const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null');
        if (typeof saved?.token === 'string' && typeof saved.code === 'string') return saved;
    } catch {
        return null;
    }
    return null;
}

async function post(action: object) {
    const response = await fetch(roomEndpoint(window.location.origin), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(action), signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data: Reply = await response.json();
    return { status: response.status, data };
}

export function useRoom() {
    const [session, setSession] = useState(restore);
    const [room, setRoom] = useState<Snapshot | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [offline, setOffline] = useState(false);
    const pending = useRef(false);
    const generation = useRef(0);

    function forget() {
        generation.current++;
        setSession(null);
        setRoom(null);
        setError(null);
        setOffline(false);
        sessionStorage.removeItem(STORAGE_KEY);
    }

    useEffect(() => {
        if (!session) return;
        let disposed = false;
        let timer: number;
        async function poll() {
            const before = generation.current;
            const current = () => !disposed && before === generation.current && !pending.current;
            try {
                if (pending.current) return;
                const { status, data } = await post({ ...session, type: 'poll' });
                if (!current()) return;
                if (status === 401 || status === 404) {
                    forget();
                    setError(data.error ?? 'החדר נסגר');
                } else if (data.room) {
                    setRoom(data.room);
                    setOffline(false);
                } else setOffline(true);
            } catch {
                if (current()) setOffline(true);
            } finally {
                if (!disposed) timer = window.setTimeout(poll, POLL_MS);
            }
        }
        void poll();
        return () => {
            disposed = true;
            window.clearTimeout(timer);
        };
    }, [session]);

    async function submit(action: Entry | Command) {
        if (pending.current) return;
        pending.current = true;
        const request = ++generation.current;
        setBusy(true);
        setError(null);
        try {
            const { data } = await post({ ...session, ...action, version: room?.version });
            if (generation.current !== request) return;
            if (data.error) {
                setError(data.error);
            } else if (data.room) {
                if (data.token) {
                    const next = { token: data.token, code: data.room.code };
                    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
                    setSession(next);
                }
                setOffline(false);
                setRoom(data.room);
            } else if (action.type === 'leave') forget();
        } catch {
            setError('לא ניתן לאשר את הפעולה. בדקו את החיבור ונסו שוב');
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }

    return {
        room: offline ? null : room,
        busy: busy || Boolean(session && !room && !offline),
        reconnecting: offline,
        error: offline ? CONNECTION_ERROR : error,
        enter: (entry: Entry) => { if (!session) void submit(entry); },
        send: (command: Command) => { if (room && session) void submit(command); },
        forget,
    };
}
