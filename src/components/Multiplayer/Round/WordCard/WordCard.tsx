import { Button, ColorSwatch, Paper, SimpleGrid, Stack, Text } from '@mantine/core';

import type { RoomProps } from '../../types';

import './WordCard.css';

export function WordCard({ room, busy, send }: RoomProps) {
    const { card, phase, teams } = room;
    const eligible = teams.filter(team => room.players.some(player => player.team === team.id));
    if (!card) return <Text c="white" ta="center" role="status">מחכים לקלף…</Text>;

    return (
        <Paper radius="xl" p="sm" shadow="xl">
            <Stack gap="sm">
                <ol className="word-card" aria-label="מילים בקלף">
                    {card.words.map((word, index) => (
                        <li key={index} aria-current={index === card.highlighted}>
                            <span>{index + 1}</span>
                            {word}
                        </li>
                    ))}
                </ol>
                {phase === 'playing' ? (
                    <SimpleGrid cols={2} spacing="xs">
                        <Button color="teal.8" size="lg" radius="xl" disabled={busy}
                            onClick={() => send({ type: 'correct' })}>
                            ✓ נכון
                        </Button>
                        <Button color="dark" variant="light" size="lg" radius="xl" disabled={busy}
                            onClick={() => send({ type: 'skip' })}>
                            דילוג
                        </Button>
                    </SimpleGrid>
                ) : (
                    <Stack gap="xs">
                        <Text fw={700} ta="center">מי ניחש נכון?</Text>
                        <SimpleGrid cols={{ base: 2, xs: 3 }} spacing="xs">
                            {eligible.map(team => (
                                <Button key={team.id} variant="light" color="dark" size="md" px="xs" radius="xl"
                                    leftSection={<ColorSwatch color={team.color} size={16} />} disabled={busy}
                                    onClick={() => send({ type: 'award', team: team.id })}>
                                    {team.name}
                                </Button>
                            ))}
                        </SimpleGrid>
                        <Button color="red.9" radius="xl" size="md" disabled={busy}
                            onClick={() => send({ type: 'award', team: null })}>
                            {phase === 'last' ? 'אף קבוצה · סיום התור' : 'אף קבוצה · דילוג'}
                        </Button>
                    </Stack>
                )}
            </Stack>
        </Paper>
    );
}
