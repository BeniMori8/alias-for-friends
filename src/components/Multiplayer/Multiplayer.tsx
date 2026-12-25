import { Alert, Button, Group, Stack, Text } from '@mantine/core';
import { Link } from 'react-router-dom';

import { useRoom } from '../../multiplayer/useRoom';
import { Lobby } from './Lobby/Lobby';
import { RoomEntry } from './RoomEntry/RoomEntry';
import { Round } from './Round/Round';

import './Multiplayer.css';

export function Multiplayer() {
    const { room, busy, error, enter, send, forget, reconnecting } = useRoom();

    return (
        <main className="multiplayer game-table" dir="rtl" lang="he">
            <Group component="header" justify="space-between" className="multiplayer__header">
                <Group gap="sm">
                    <span className="multiplayer__brand">Benias</span>
                    {room && <Text fw={600}>חדר <bdi dir="ltr">{room.code}</bdi></Text>}
                </Group>
                {room ? (
                    <Button variant="white" color="red.9" radius="xl" disabled={busy}
                        onClick={() => send({ type: 'leave' })}>
                        יציאה מהחדר
                    </Button>
                ) : (
                    <Button component={Link} to="/" variant="white" color="red.9" radius="xl">
                        חזרה למסך הבית
                    </Button>
                )}
            </Group>

            <Stack className="multiplayer__content" gap="md" aria-busy={busy}>
                {error && (
                    <Alert color="red" radius="lg" maw="32rem" w="100%" mx="auto">
                        <Group justify="space-between" gap="xs">
                            <Text fw={600}>{error}</Text>
                            {!room && (
                                <Button variant="outline" color="red.9" disabled={busy} onClick={forget}>
                                    ניקוי החיבור השמור
                                </Button>
                            )}
                        </Group>
                    </Alert>
                )}
                {reconnecting ? null : !room ? (
                    <RoomEntry busy={busy} enter={enter} />
                ) : room.phase === 'lobby' ? (
                    <Lobby room={room} busy={busy} send={send} />
                ) : (
                    <Round room={room} busy={busy} send={send} />
                )}
            </Stack>
        </main>
    );
}
