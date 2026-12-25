import { Button, Group, Loader, Stack, Text } from '@mantine/core';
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
                    <span className="multiplayer__brand" dir="ltr">Benias</span>
                    {room && <Text className="multiplayer__code">חדר <bdi dir="ltr">{room.code}</bdi></Text>}
                </Group>
                {room ? (
                    <Button variant="white" className="multiplayer__exit" disabled={busy}
                        onClick={() => send({ type: 'leave' })}>
                        יציאה מהחדר
                    </Button>
                ) : (
                    <Link to="/" className="multiplayer__exit">
                        חזרה למסך הבית
                    </Link>
                )}
            </Group>

            <Stack className="multiplayer__content" gap="md" aria-busy={busy}>
                {error && (
                    <Stack className="multiplayer__notice game-paper" role="alert" align="center" gap="xs">
                        {reconnecting && <Loader color="var(--game-ink)" type="dots" />}
                        <Text fw={600} ta="center">{error}</Text>
                        {!room && (
                            <Button className="multiplayer__secondary" disabled={busy} onClick={forget}>
                                ניקוי החיבור השמור
                            </Button>
                        )}
                    </Stack>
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
