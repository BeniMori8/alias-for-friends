import { Button, ColorSwatch, Group, Paper, Progress, SimpleGrid, Stack, Text, Title } from '@mantine/core';

import cards from '../../../assets/benias-cards.webp';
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
            <SimpleGrid className="round__stats" cols={3} spacing="xs" data-urgent={isUrgent}>
                <Text ta="center" fw={600} c="teal.9">נכונות<br /><strong>{correct}</strong></Text>
                <Text ta="center" fw={600} c={isUrgent ? 'red.9' : 'dark'} role={isSteal ? 'status' : 'timer'}>
                    {isSteal ? 'קלף' : 'שניות'}<br />
                    <strong>{isSteal ? `${resolved + 1} מתוך ${STEAL_ROUND_CARD_COUNT}` : remainingSeconds}</strong>
                </Text>
                <Text ta="center" fw={600} c="gray.7">דילוגים<br /><strong>{skipped}</strong></Text>
            </SimpleGrid>
            <Progress
                className="round__progress" size="md" value={fraction * 100} color={isUrgent ? 'var(--game-red)' : 'var(--game-gold)'}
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
            <Paper className="round__banner" p="sm" data-phase={phase}>
                <Stack gap="xs">
                    {winner !== null ? (
                        <Group className="round__victory" role="status" justify="center" gap="sm">
                            <img src={cards} width="960" height="640" alt="" />
                            <Title order={1} ta="center">{teams[winner].name} ניצחה!</Title>
                        </Group>
                    ) : !explainer ? (
                        <Text fw={600} ta="center" role="status">מחכים לשחקנים מחוברים משתי קבוצות לפחות</Text>
                    ) : (
                        <>
                            <Group justify="center" gap="xs" className="round__turn" aria-live="polite">
                                <ColorSwatch color={team.color} size={20} />
                                <Title order={1} size="h3" ta="center">
                                    {team.name} · {isExplainer ? 'תורך להסביר' : <>התור של <bdi>{explainer}</bdi></>}
                                </Title>
                            </Group>
                            {isSteal && <Text ta="center" fw={700} c="red.9">סיבוב גניבה · כל הקבוצות מנחשות</Text>}
                            {phase === 'last' && <Text ta="center" fw={700} c="red.9">הזמן נגמר! כולם יכולים לנחש את המילה האחרונה</Text>}
                            {phase === 'ready' && !isExplainer && <Text ta="center" role="status">מחכים לתחילת התור</Text>}
                            {phase === 'playing' && !isExplainer && (
                                <Text ta="center" fw={600}>{myTeam === activeTeam ? 'הקבוצה שלכם מנחשת!' : 'הקבוצה היריבה מנחשת'}</Text>
                            )}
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
                    <Group justify="center" gap="sm" className="round__standings" aria-label="מיקום הקבוצות בלוח">
                        {teams.map(({ id, name, color, position }) => (
                            <Paper key={id} className="round__score" px="sm" py={6}
                                data-mine={id === myTeam} data-winner={id === winner}>
                                <Group gap={6}>
                                    <ColorSwatch color={color} size={16} />
                                    <Text size="sm" fw={600}>{name}{id === myTeam && ' (שלי)'}</Text>
                                    <Text className="round__position" dir="ltr">{position + 1}/{boardSize}</Text>
                                </Group>
                            </Paper>
                        ))}
                    </Group>
                </>
            )}
        </Stack>
    );
}
