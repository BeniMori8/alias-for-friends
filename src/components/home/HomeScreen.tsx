import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameMenu } from '../shared/GameMenu/GameMenu';
import { hasValidSessionGame } from '../../utils/sessionGame';
import { isFirebaseOrigin, roomEndpoint } from '../../multiplayer/protocol';
import './HomeScreen.css';

const WAKE_TIMEOUT_MS = 90_000;
const RETRY_MS = 4000;

export const HomeScreen: React.FC = () => {
    const navigate = useNavigate();
    const [hasSession] = useState(hasValidSessionGame);
    const [rooms, setRooms] = useState<'checking' | 'ready' | 'offline'>('checking');
    const [attempt, setAttempt] = useState(0);
    const origin = typeof window === 'undefined' ? '' : window.location.origin;
    const remote = isFirebaseOrigin(origin);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        let timer: number;
        const timeout = window.setTimeout(() => {
            controller.abort();
            window.clearTimeout(timer);
            setRooms('offline');
        }, WAKE_TIMEOUT_MS);
        async function checkRooms() {
            try {
                const response = await fetch(roomEndpoint(origin), { signal });
                if (response.ok && (await response.json()).multiplayer === true) {
                    window.clearTimeout(timeout);
                    if (!signal.aborted) setRooms('ready');
                    return;
                }
            } catch {
                // During a cold start Render can return a temporary page without CORS headers.
            }
            if (signal.aborted) return;
            if (remote) timer = window.setTimeout(checkRooms, RETRY_MS);
            else {
                window.clearTimeout(timeout);
                setRooms('offline');
            }
        }
        void checkRooms();
        return () => {
            window.clearTimeout(timeout);
            controller.abort();
            window.clearTimeout(timer);
        };
    }, [origin, remote, attempt]);

    const handleStartGame = () => {
        navigate('/settings');
    };

    const handleContinueGame = () => {
        // Navigate to board with resume flag - sessionStorage is source of truth
        navigate('/board', { state: { resumeSession: true } });
    };

    return (
        <GameMenu>
            <div className="home-screen">
                <button onClick={handleStartGame} className="game-action">
                    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M18 8.3a2 2 0 0 1 0 3.4l-13 7A2 2 0 0 1 2 17V3a2 2 0 0 1 3-1.7Z" />
                    </svg>
                    משחק במכשיר אחד
                </button>
                {remote && rooms === 'checking' && (
                    <p role="status">מתחברים למשחק מרובה משתתפים… זה יכול לקחת כדקה</p>
                )}
                {remote && rooms === 'offline' && (
                    <button className="game-action game-action--secondary" onClick={() => {
                        setRooms('checking');
                        setAttempt(value => value + 1);
                    }}>
                        החיבור נכשל · נסו שוב
                    </button>
                )}
                {rooms === 'ready' && (
                    <button onClick={() => navigate('/multiplayer')} className="game-action game-action--secondary">
                        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"
                            fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                            <circle cx="12" cy="12" r="10" />
                            <ellipse cx="12" cy="12" rx="4.5" ry="10" />
                            <path d="M2 12h20" />
                        </svg>
                        משחק מרובה משתתפים
                    </button>
                )}
                {hasSession && (
                    <button onClick={handleContinueGame} className="game-action game-action--secondary">
                        המשך משחק נוכחי
                    </button>
                )}
            </div>
        </GameMenu>
    );
};
