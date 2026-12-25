import { NumberInput, Switch } from '@mantine/core';
import { useState } from 'react';
import {
    MIN_ROUND_DURATION, MAX_ROUND_DURATION, MIN_TEAMS, MAX_TEAMS,
    MIN_BOARD_SIZE, MAX_BOARD_SIZE, STEAL_CELL_INTERVAL,
} from '../settings.constants';
import './GeneralSettings.css';

interface GeneralSettingsProps {
    roundDuration: number;
    teamCount: number;
    boardSize: number;
    stealRoundsEnabled: boolean;
    onRoundDurationChange: (value: number) => void;
    onTeamCountChange: (value: number) => void;
    onBoardSizeChange: (value: number) => void;
    onStealRoundsEnabledChange: (value: boolean) => void;
}

interface CounterProps {
    label: string;
    min: number;
    max: number;
    value: number;
    step: number;
    onChange: (value: number) => void;
}

function Counter({ label, min, max, value, step, onChange }: CounterProps) {
    const [draft, setDraft] = useState<number | string | null>(null);
    const commit = () => {
        if (draft !== null && draft !== '') onChange(Math.min(max, Math.max(min, Number(draft))));
        setDraft(null);
    };

    return (
        <div className="rule-row">
            <div>
                <strong>{label}</strong>
                <small dir="ltr">{min} – {max}</small>
            </div>
            <div className="rule-counter" dir="ltr">
                <button type="button" aria-label={`הפחתה · ${label}`} disabled={value <= min}
                    onClick={() => onChange(Math.max(min, value - step))}>−</button>
                <NumberInput hideControls min={min} max={max} step={step} allowDecimal={false} allowNegative={false} allowLeadingZeros={false}
                    aria-label={label} value={draft ?? value} onChange={setDraft} onBlur={commit}
                    onKeyDown={event => {
                        if (event.key === 'Enter') event.currentTarget.blur();
                    }} />
                <button type="button" aria-label={`הוספה · ${label}`} disabled={value >= max}
                    onClick={() => onChange(Math.min(max, value + step))}>+</button>
            </div>
        </div>
    );
}

export function GeneralSettings({
    roundDuration, teamCount, boardSize, stealRoundsEnabled,
    onRoundDurationChange, onTeamCountChange, onBoardSizeChange, onStealRoundsEnabledChange,
}: GeneralSettingsProps) {
    return (
        <section className="settings-card game-paper">
            <h2 className="settings-section-title"><span aria-hidden="true">?</span>כללי המשחק</h2>
            <Counter label="זמן לסיבוב בשניות" min={MIN_ROUND_DURATION} max={MAX_ROUND_DURATION}
                value={roundDuration} onChange={onRoundDurationChange} step={10} />
            <Counter label="מספר קבוצות" min={MIN_TEAMS} max={MAX_TEAMS}
                value={teamCount} onChange={onTeamCountChange} step={1} />
            <Counter label="משבצות בלוח" min={MIN_BOARD_SIZE} max={MAX_BOARD_SIZE}
                value={boardSize} onChange={onBoardSizeChange} step={4} />
            <div className="rule-row">
                <div>
                    <strong>סיבובי גניבה</strong>
                    <small>כל {STEAL_CELL_INTERVAL} משבצות יש סיבוב שבו כולם מנחשים יחד</small>
                </div>
                <Switch aria-label="סיבובי גניבה" checked={stealRoundsEnabled}
                    onChange={event => onStealRoundsEnabledChange(event.currentTarget.checked)}
                    size="lg" color="teal.8" className="settings-switch" />
            </div>
        </section>
    );
}
