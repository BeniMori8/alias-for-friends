import type { TeamInfo } from '../CardRound.types';

import './TeamAward.css';

interface TeamAwardProps {
    word: string;
    teams: TeamInfo[];
    teamId: string | null;
    onChange: (teamId: string | null) => void;
    label?: string;
}

export function TeamAward({ word, teams, teamId, onChange, label }: TeamAwardProps) {
    const selectedTeam = teams.find(team => team.id === teamId);
    return (
        <label className="round-summary__row team-award">
            <span>
                {label && <small>{label}</small>}
                {word}
            </span>
            <span className="team-award__select">
                <span className="game-token team-award__token" style={{ backgroundColor: selectedTeam?.color }} />
                <select value={teamId ?? ''} onChange={event => onChange(event.target.value || null)}
                    aria-label={`מי ניחש נכון? ${word}`}>
                    <option value="">אף קבוצה</option>
                    {teams.map(team => <option key={team.id} value={team.id}>{team.name}</option>)}
                </select>
            </span>
        </label>
    );
}
