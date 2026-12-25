import { MAX_TEAMS } from '../settings.constants';
import type { TeamSettings } from '../settings.types';
import { TeamCard } from '../TeamCard/TeamCard';

interface TeamConfigurationProps {
    teams: TeamSettings[];
    onTeamCountChange: (count: number) => void;
    onTeamNameChange: (id: number, name: string) => void;
    onTeamColorChange: (id: number, color: string) => void;
}

export function TeamConfiguration({ teams, onTeamCountChange, onTeamNameChange, onTeamColorChange }: TeamConfigurationProps) {
    return (
        <section className="settings-card game-paper">
            <h2 className="settings-section-title"><span aria-hidden="true">!</span>הקבוצות שלכם</h2>
            <div className="team-list">
                <div className="team-labels"><span>צבע</span><span>שם הקבוצה</span></div>
                {teams.map((team, index) => (
                    <TeamCard
                        key={team.id}
                        team={team}
                        index={index}
                        allTeams={teams}
                        onNameChange={onTeamNameChange}
                        onColorChange={onTeamColorChange}
                    />
                ))}
                {teams.length < MAX_TEAMS && (
                    <button type="button" className="add-team" onClick={() => onTeamCountChange(teams.length + 1)}>
                        + הוספת קבוצה
                    </button>
                )}
            </div>
        </section>
    );
}
