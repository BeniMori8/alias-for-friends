import { useState, type FormEvent } from 'react';
import {
    Button, NumberInput, Paper, SegmentedControl, SimpleGrid, Stack, Switch, Text, TextInput, Title,
} from '@mantine/core';

import cards from '../../../assets/benias-cards.webp';
import { CODE_LENGTH, NAME_LIMIT, type Entry } from '../../../multiplayer/protocol';
import {
    DEFAULT_BOARD_SIZE, DEFAULT_ROUND_DURATION, DEFAULT_STEAL_ROUNDS_ENABLED,
    MAX_BOARD_SIZE, MAX_ROUND_DURATION, MAX_TEAMS, MIN_BOARD_SIZE, MIN_ROUND_DURATION, MIN_TEAMS,
} from '../../settings/settings.constants';

import './RoomEntry.css';

interface RoomEntryProps {
    busy: boolean;
    enter: (entry: Entry) => void;
}

const TEAM_COUNTS = Array.from({ length: MAX_TEAMS - MIN_TEAMS + 1 }, (_, i) => String(i + MIN_TEAMS));
const SECONDS_STEP = 10;
const BOARD_STEP = 4;

export function RoomEntry({ busy, enter }: RoomEntryProps) {
    const [mode, setMode] = useState('create');
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const [teamCount, setTeamCount] = useState(String(MIN_TEAMS));
    const [seconds, setSeconds] = useState<number | string>(DEFAULT_ROUND_DURATION);
    const [boardSize, setBoardSize] = useState<number | string>(DEFAULT_BOARD_SIZE);
    const [stealRounds, setStealRounds] = useState(DEFAULT_STEAL_ROUNDS_ENABLED);

    const isJoin = mode === 'join';
    const validSettings = Number(seconds) >= MIN_ROUND_DURATION && Number(seconds) <= MAX_ROUND_DURATION
        && Number(boardSize) >= MIN_BOARD_SIZE && Number(boardSize) <= MAX_BOARD_SIZE;
    const validCode = code.length === CODE_LENGTH && /^[A-Z0-9]+$/.test(code);
    const canEnter = name.trim().length > 0 && (isJoin ? validCode : validSettings);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy || !canEnter) return;

        if (isJoin) {
            enter({ type: 'join', name: name.trim(), code });
        } else {
            enter({
                type: 'create',
                name: name.trim(),
                settings: {
                    teamCount: Number(teamCount), seconds: Number(seconds), boardSize: Number(boardSize), stealRounds,
                },
            });
        }
    }

    return (
        <Paper component="form" className="room-entry" onSubmit={submit} noValidate>
            <header className="room-entry__title">
                <img src={cards} width="960" height="640" alt="" />
                <Title order={1}>משחק עם חברים</Title>
            </header>
            <Stack gap="md">
                <SegmentedControl
                    size="md" radius="lg" color="var(--game-ink)" aria-label="כניסה למשחק" value={mode} onChange={setMode} disabled={busy}
                    data={[{ value: 'create', label: 'חדר חדש' }, { value: 'join', label: 'הצטרפות' }]}
                />
                <TextInput
                    size="md" radius="md" label="השם שלך" autoComplete="nickname" placeholder="איך קוראים לך?"
                    maxLength={NAME_LIMIT} value={name} onChange={e => setName(e.currentTarget.value)} disabled={busy}
                />
                {isJoin ? (
                    <TextInput
                        size="md" radius="md" label="קוד החדר" description={`הקוד שקיבלת מחברים (${CODE_LENGTH} תווים)`}
                        dir="ltr" autoCapitalize="characters" maxLength={CODE_LENGTH} autoComplete="off" spellCheck={false}
                        error={code.length === CODE_LENGTH && !validCode ? 'הקוד כולל אותיות באנגלית וספרות בלבד' : null}
                        value={code} disabled={busy} className="room-entry__code" placeholder="ABC123"
                        onChange={e => setCode(e.currentTarget.value.replace(/\s/g, '').toUpperCase())}
                    />
                ) : (
                    <>
                        <div>
                            <Text fw={600} mb={4}>מספר קבוצות</Text>
                            <SegmentedControl
                                fullWidth size="md" radius="md" color="var(--game-ink)" aria-label="מספר קבוצות"
                                data={TEAM_COUNTS} value={teamCount} onChange={setTeamCount} disabled={busy}
                            />
                        </div>
                        <SimpleGrid cols={2} spacing="sm">
                            <NumberInput
                                label="שניות לתור" description={`${MIN_ROUND_DURATION}–${MAX_ROUND_DURATION}`}
                                size="md" radius="md" allowDecimal={false} disabled={busy}
                                min={MIN_ROUND_DURATION} max={MAX_ROUND_DURATION} step={SECONDS_STEP}
                                value={seconds} onChange={setSeconds}
                            />
                            <NumberInput
                                label="משבצות בלוח" description={`${MIN_BOARD_SIZE}–${MAX_BOARD_SIZE}`}
                                size="md" radius="md" allowDecimal={false} disabled={busy}
                                min={MIN_BOARD_SIZE} max={MAX_BOARD_SIZE} step={BOARD_STEP}
                                value={boardSize} onChange={setBoardSize}
                            />
                        </SimpleGrid>
                        <Switch
                            label="סיבובי גניבה" color="var(--game-red)" size="md" disabled={busy}
                            description="במשבצות הגניבה כל הקבוצות יכולות לנחש"
                            checked={stealRounds} onChange={e => setStealRounds(e.currentTarget.checked)}
                        />
                    </>
                )}
                <Button className="multiplayer__primary" type="submit" radius="xl" size="lg"
                    loading={busy} disabled={!canEnter || busy}>
                    {isJoin ? 'כניסה לחדר' : 'יצירת חדר'}
                </Button>
            </Stack>
        </Paper>
    );
}
