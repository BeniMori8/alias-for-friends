import { Select, TextInput } from '@mantine/core';
import type { TeamSettings } from '../settings.types';
import { PRESET_COLORS, COLOR_NAMES, MAX_TEAM_NAME_LENGTH } from '../settings.constants';
import './TeamCard.css';

interface TeamCardProps {
    team: TeamSettings;
    index: number;
    allTeams: TeamSettings[];
    onNameChange: (id: number, name: string) => void;
    onColorChange: (id: number, color: string) => void;
}

export function TeamCard({ team, index, allTeams, onNameChange, onColorChange }: TeamCardProps) {
    const used = allTeams.filter(other => other.id !== team.id).map(other => other.color);
    const colors = PRESET_COLORS.filter(color => !used.includes(color))
        .map(color => ({ value: color, label: COLOR_NAMES[color] }));
    const defaultName = `קבוצה ${index + 1}`;

    return (
        <div className="team-card">
            <Select
                aria-label={`צבע לקבוצה ${index + 1}`}
                value={team.color}
                allowDeselect={false}
                onChange={color => color && onColorChange(team.id, color)}
                data={colors}
                className="team-color-field"
                maxDropdownHeight={210}
                renderOption={({ option }) => (
                    <span className="color-choice">
                        <span className="game-token" style={{ backgroundColor: option.value }} />
                        {option.label}
                    </span>
                )}
                leftSection={<span className="game-token" style={{ backgroundColor: team.color }} />}
                classNames={{ dropdown: 'team-card-color-dropdown' }}
            />
            <TextInput
                value={team.name}
                onChange={event => onNameChange(team.id, event.currentTarget.value)}
                onBlur={event => {
                    if (!event.currentTarget.value.trim()) onNameChange(team.id, defaultName);
                }}
                maxLength={MAX_TEAM_NAME_LENGTH}
                placeholder={defaultName}
                aria-label={`שם קבוצה ${index + 1}`}
                className="team-name-input"
            />
        </div>
    );
}
