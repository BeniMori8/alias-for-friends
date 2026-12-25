import { Badge, Button, ColorSwatch, Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';

import { TEAM_LIMIT } from '../../../multiplayer/protocol';
import type { RoomProps } from '../types';

import './Lobby.css';

export function Lobby({ room, busy, send }: RoomProps) {
    const clipboard = useClipboard();
    const { code, host, me, teams, players } = room;
    const canStart = teams.every(team => players.some(p => p.team === team.id && p.online));

    return (
        <Stack className="lobby" w="100%" mx="auto" gap="lg">
            <Paper className="lobby__ticket" p="md">
                <Title order={1} size="h3" ta="center">שתפו את קוד החדר עם החברים</Title>
                <Group justify="center" gap="sm" my="xs">
                    <Text dir="ltr" className="lobby__code">
                        {code}
                    </Text>
                    <Button className="multiplayer__primary" onClick={() => clipboard.copy(code)}>
                        <span role="status">{clipboard.copied ? 'הועתק!' : 'העתקת קוד'}</span>
                    </Button>
                </Group>
                {clipboard.error && <Text ta="center" role="alert">ההעתקה נכשלה, אפשר לסמן את הקוד ידנית</Text>}
                <Text className="lobby__rules" ta="center">
                    {room.seconds} שניות לתור · {room.boardSize} משבצות · {room.stealRounds ? 'עם' : 'בלי'} סיבובי גניבה
                </Text>
            </Paper>

            <SimpleGrid cols={{ base: 1, xs: 2, sm: teams.length === 2 ? 2 : 3 }} spacing="md">
                {teams.map(team => {
                    const members = players.filter(p => p.team === team.id);
                    const isMine = members.some(p => p.name === me);
                    const isFull = members.length >= TEAM_LIMIT;
                    return (
                        <Paper key={team.id} className="lobby__team" data-mine={isMine} p="md">
                            <div className="lobby__stripe" style={{ backgroundColor: team.color }} />
                            <Stack gap="xs" h="100%">
                                <Group justify="space-between">
                                    <Group gap="xs">
                                        <ColorSwatch color={team.color} size={22} />
                                        <Title order={2} size="h4">{team.name}</Title>
                                    </Group>
                                    <Text dir="ltr" className="lobby__count">{members.length}/{TEAM_LIMIT}</Text>
                                </Group>
                                {!members.length && <Text c="gray.7" size="sm">מחכים לשחקנים</Text>}
                                {members.map(player => (
                                    <Group key={player.name} gap={6} className="lobby__player">
                                        <span aria-hidden="true" className="lobby__seat" data-online={player.online} />
                                        <Text fw={player.name === me ? 700 : 400}>
                                            <bdi>{player.name}</bdi>{player.name === me && ' (אני)'}
                                        </Text>
                                        {player.name === host && <Badge color="dark" variant="light">מנהל החדר</Badge>}
                                        {!player.online && <Badge color="gray">מנותק</Badge>}
                                    </Group>
                                ))}
                                {isMine ? (
                                    <Text className="lobby__mine" ta="center" mt="auto" fw={700}>✓ הקבוצה שלי</Text>
                                ) : (
                                    <Button className="multiplayer__secondary" mt="auto" disabled={busy || isFull}
                                        onClick={() => send({ type: 'team', team: team.id })}>
                                        {isFull ? 'הקבוצה מלאה' : `מעבר ל${team.name}`}
                                    </Button>
                                )}
                            </Stack>
                        </Paper>
                    );
                })}
            </SimpleGrid>

            <Stack align="center" gap="sm" className="lobby__start">
                {!canStart && <Text c="white" ta="center" role="status">צריך לפחות שחקן מחובר אחד בכל קבוצה</Text>}
                {host === me ? (
                    <Button className="multiplayer__primary" size="lg" radius="xl" w="100%" maw="24rem"
                        disabled={!canStart || busy} onClick={() => send({ type: 'start' })}>
                        התחלת המשחק
                    </Button>
                ) : (
                    <Text c="white" ta="center" role="status">מחכים שמנהל החדר יתחיל את המשחק</Text>
                )}
            </Stack>
        </Stack>
    );
}
