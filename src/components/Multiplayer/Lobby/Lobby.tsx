import { Badge, Button, ColorSwatch, Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';

import { TEAM_LIMIT } from '../../../multiplayer/protocol';
import type { RoomProps } from '../types';

export function Lobby({ room, busy, send }: RoomProps) {
    const clipboard = useClipboard();
    const { code, host, me, teams, players } = room;
    const canStart = teams.every(team => players.some(p => p.team === team.id && p.online));

    return (
        <Stack w="100%" maw="48rem" mx="auto" gap="md">
            <Paper radius="xl" shadow="md" p="md" bg="var(--multiplayer-cream)">
                <Title order={1} size="h4" ta="center">שתפו את קוד החדר עם החברים</Title>
                <Group justify="center" gap="sm" my="xs">
                    <Text dir="ltr" fw={700} fz="2rem" c="red.9" style={{ letterSpacing: '0.12em', userSelect: 'all' }}>
                        {code}
                    </Text>
                    <Button radius="xl" color="dark" onClick={() => clipboard.copy(code)}>
                        {clipboard.copied ? 'הועתק!' : 'העתקת קוד'}
                    </Button>
                </Group>
                {clipboard.error && <Text ta="center" role="alert">ההעתקה נכשלה, אפשר לסמן את הקוד ידנית</Text>}
                <Text ta="center" size="sm">
                    {room.seconds} שניות לתור · {room.boardSize} משבצות · {room.stealRounds ? 'עם' : 'בלי'} סיבובי גניבה
                </Text>
            </Paper>

            <SimpleGrid cols={{ base: 1, xs: 2, sm: teams.length === 2 ? 2 : 3 }} spacing="sm">
                {teams.map(team => {
                    const members = players.filter(p => p.team === team.id);
                    const isMine = members.some(p => p.name === me);
                    const isFull = members.length >= TEAM_LIMIT;
                    return (
                        <Paper key={team.id} radius="lg" p="md" shadow="sm"
                            style={{ borderTop: `6px solid ${team.color}` }}>
                            <Stack gap="xs" h="100%">
                                <Group justify="space-between">
                                    <Group gap="xs">
                                        <ColorSwatch color={team.color} size={18} />
                                        <Title order={2} size="h4">{team.name}</Title>
                                    </Group>
                                    <Text dir="ltr" size="sm" c="gray.7">{members.length}/{TEAM_LIMIT}</Text>
                                </Group>
                                {!members.length && <Text c="gray.7" size="sm">מחכים לשחקנים</Text>}
                                {members.map(player => (
                                    <Group key={player.name} gap={6}>
                                        <Text fw={player.name === me ? 700 : 400}>
                                            <bdi>{player.name}</bdi>{player.name === me && ' (אני)'}
                                        </Text>
                                        {player.name === host && <Badge color="dark" variant="light">מנהל החדר</Badge>}
                                        {!player.online && <Badge color="gray">מנותק</Badge>}
                                    </Group>
                                ))}
                                {isMine ? (
                                    <Text ta="center" mt="auto" py="xs" fw={700} c="red.9">הקבוצה שלי</Text>
                                ) : (
                                    <Button variant="light" color="dark" radius="xl" mt="auto" disabled={busy || isFull}
                                        onClick={() => send({ type: 'team', team: team.id })}>
                                        {isFull ? 'הקבוצה מלאה' : `מעבר ל${team.name}`}
                                    </Button>
                                )}
                            </Stack>
                        </Paper>
                    );
                })}
            </SimpleGrid>

            <Stack align="center" gap="xs">
                {!canStart && <Text c="white" ta="center">צריך לפחות שחקן מחובר אחד בכל קבוצה</Text>}
                {host === me ? (
                    <Button className="multiplayer__primary" size="lg" radius="xl" w="100%" maw="24rem"
                        disabled={!canStart || busy} onClick={() => send({ type: 'start' })}>
                        התחלת המשחק
                    </Button>
                ) : (
                    <Text c="white" ta="center">מחכים שמנהל החדר יתחיל את המשחק</Text>
                )}
            </Stack>
        </Stack>
    );
}
