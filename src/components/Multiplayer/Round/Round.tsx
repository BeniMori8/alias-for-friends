import { Button, ColorSwatch, Group, Paper, Progress, SimpleGrid, Stack, Text, Title } from '@mantine/core';

import { TIMER_CONSTANTS } from '../../cards/CardRound.constants';
import { STEAL_ROUND_CARD_COUNT } from '../../settings/settings.constants';
import { BeniasBoard } from '../../BeniasBoard/BeniasBoard';
import { isStealCell } from '../../BeniasBoard/types';
import { WordCard } from './WordCard/WordCard';
import type { Snapshot } from '../../../multiplayer/protocol';
import type { RoomProps } from '../types';

import './Round.css';

function RoundStats({ room }: { room: Snapshot }) {
    const { correct, skipped, phase, remainingSeconds, seconds } = room;
    const isSteal = phase === 'steal';
    const resolved = correct + skipped;
    const fraction = isSteal ? resolved / STEAL_ROUND_CARD_COUNT : remainingSeconds / seconds;
    const isUrgent = !isSteal && remainingSeconds <= TIMER_CONSTANTS.URGENT_THRESHOLD_SECONDS;

    return (
        <Stack gap="xs">
            <SimpleGrid cols={3} spacing="xs">
                <Text ta="center" fw={600} c="teal.9">נכונות<br /><strong>{correct}</strong></Text>
                <Text ta="center" fw={600} c={isUrgent ? 'red.9' : 'dark'} role={isSteal ? 'status' : 'timer'}>
                    {isSteal ? 'קלף' : 'שניות'}<br />
                    <strong>{isSteal ? `${resolved + 1} מתוך ${STEAL_ROUND_CARD_COUNT}` : remainingSeconds}</strong>
                </Text>
                <Text ta="center" fw={600} c="gray.7">דילוגים<br /><strong>{skipped}</strong></Text>
            </SimpleGrid>
            <Progress
                value={fraction * 100} color={isUrgent ? 'red.8' : 'yellow.5'}
                aria-label={isSteal ? 'קלפים שהסתיימו' : 'זמן שנותר'}
            />
        </Stack>
    );
}

export function Round({ room, busy, send }: RoomProps) {
    const { teams, phase, explainer, activeTeam, winner, me, boardSize } = room;
    const isExplainer = explainer === me;
    const isLive = phase === 'playing' || phase === 'last' || phase === 'steal';
    const showCard = isExplainer && isLive;
    const team = teams[activeTeam];
    const isSteal = phase === 'steal' || (phase === 'ready' && room.stealRounds && isStealCell(team.position, boardSize));
    const myTeam = room.players.find(player => player.name === me)?.team;

    return (
        <Stack className="round" data-card={showCard} w="100%" mx="auto" gap="sm">
            <Paper radius="xl" p="sm" shadow="md">
                <Stack gap="xs">
                    {winner !== null ? (
                        <Title order={1} size="h2" c="red.9" ta="center" role="status">
                            🏆 {teams[winner].name} ניצחה!
                        </Title>
                    ) : !explainer ? (
                        <Text fw={600} ta="center" role="status">מחכים לשחקנים מחוברים משתי קבוצות לפחות</Text>
                    ) : (
                        <>
                            <Group justify="center" gap="xs" aria-live="polite">
                                <ColorSwatch color={team.color} size={20} />
                                <Title order={1} size="h3" ta="center">
                                    {team.name} · {isExplainer ? 'תורך להסביר' : <>התור של <bdi>{explainer}</bdi></>}
                                </Title>
                            </Group>
                            {isSteal && <Text ta="center" fw={700} c="red.9">סיבוב גניבה · כל הקבוצות מנחשות</Text>}
                            {phase === 'last' && <Text ta="center" fw={700} c="red.9">הזמן נגמר! כולם יכולים לנחש את המילה האחרונה</Text>}
                            {phase === 'ready' && !isExplainer && <Text ta="center">מחכים לתחילת התור</Text>}
                            {phase === 'ready' && isExplainer && (
                                <Button size="lg" radius="xl" mx="auto" mb="xs" className="multiplayer__primary"
                                    disabled={busy} onClick={() => send({ type: 'begin' })}>
                                    {isSteal ? 'התחלת סיבוב גניבה' : `התחלת התור · ${room.seconds} שניות`}
                                </Button>
                            )}
                            {isLive && <RoundStats room={room} />}
                        </>
                    )}
                </Stack>
            </Paper>

            {showCard ? (
                <WordCard room={room} send={send} busy={busy} />
            ) : (
                <>
                    <div className="round__board" data-steal={room.stealRounds}>
                        <BeniasBoard teams={teams} boardSize={boardSize} />
                    </div>
                    <Group justify="center" gap="xs">
                        {teams.map(({ id, name, color, position }) => (
                            <Paper key={id} radius="xl" px="sm" py={6} bg={id === myTeam ? 'var(--multiplayer-cream)' : 'white'}>
                                <Group gap={6}>
                                    <ColorSwatch color={color} size={16} />
                                    <Text size="sm" fw={600}>{name}{id === myTeam && ' (שלי)'}</Text>
                                    <Text size="sm" dir="ltr">{position + 1}/{boardSize}</Text>
                                </Group>
                            </Paper>
                        ))}
                    </Group>
                </>
            )}
        </Stack>
    );
}
