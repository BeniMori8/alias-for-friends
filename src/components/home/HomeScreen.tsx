import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Stack, Title, Text, Center } from '@mantine/core';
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
        <div className="home-screen-container">
            <Center style={{ minHeight: '100vh' }}>
                <Container size="lg">
                    <Stack align="center" gap="xl">
                        <div className="home-screen-title-wrapper">
                            <Title order={1} className="home-screen-title">
                                Benias
                            </Title>
                            <Text className="home-screen-subtitle-top">
                                במטרה להרוס חברויות
                            </Text>
                        </div>

                        <Stack align="center" gap="md">
                            <button
                                onClick={handleStartGame}
                                className="home-screen-start-button"
                            >
                                התחל משחק
                            </button>

                            {remote && rooms === 'checking' && (
                                <Text c="white" role="status">מתחברים למשחק מרובה משתתפים… זה יכול לקחת כדקה</Text>
                            )}
                            {remote && rooms === 'offline' && (
                                <button className="home-screen-continue-button" onClick={() => {
                                    setRooms('checking');
                                    setAttempt(value => value + 1);
                                }}>
                                    החיבור נכשל · נסו שוב
                                </button>
                            )}
                            {rooms === 'ready' && (
                                <button
                                    onClick={() => navigate('/multiplayer')}
                                    className="home-screen-continue-button"
                                >
                                    משחק מרובה משתתפים
                                </button>
                            )}

                            {hasSession && (
                                <button
                                    onClick={handleContinueGame}
                                    className="home-screen-continue-button"
                                >
                                    המשך משחק נוכחי
                                </button>
                            )}
                        </Stack>

                        <div className="home-screen-decorations">
                            <span className="decoration-icon">🗣️</span>
                            <span className="decoration-icon">🤔</span>
                            <span className="decoration-icon">🗣️</span>
                        </div>
                    </Stack>
                </Container>
            </Center>
        </div>
    );
};
