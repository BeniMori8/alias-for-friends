import type { TeamInfo } from '../CardRound.types';

import './TeamTokenPicker.css';

interface TeamTokenPickerProps {
    teams: TeamInfo[];
    selectedTeamId: string | null;
    onSelectTeam: (teamId: string) => void;
    locked: boolean;
}

export function TeamTokenPicker({ teams, selectedTeamId, onSelectTeam, locked }: TeamTokenPickerProps) {
    return (
        <fieldset className="team-token-picker">
            <legend>מי ניחש נכון?</legend>
            {teams.map(team => (
                <button key={team.id} type="button" className="game-action game-action--secondary"
                    aria-pressed={selectedTeamId === team.id} aria-disabled={locked}
                    onClick={() => !locked && onSelectTeam(team.id)}>
                    <span className="game-token" style={{ backgroundColor: team.color }} />
                    <bdi>{team.name}</bdi>
                </button>
            ))}
        </fieldset>
    );
}
