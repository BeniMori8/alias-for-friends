import { useGameState } from '../../state/useGameState';
import './TeamBar.css';

interface TeamBarProps {
    onStartRound: () => void;
    isRoundActive: boolean;
    isGameOver: boolean;
    isStealRound: boolean;
}

export function TeamBar({ onStartRound, isRoundActive, isGameOver, isStealRound }: TeamBarProps) {
    const { teams, currentTeamIndex, boardSize, roundDurationSeconds } = useGameState();
    const current = teams[currentTeamIndex];
    if (!current) return null;

    return (
        <section className="team-bar-container game-paper" aria-label="מצב המשחק">
            <div className="team-bar-group">
                {teams.map((team, index) => {
                    const isActive = index === currentTeamIndex;
                    const remaining = Math.max(0, boardSize - 1 - team.position);
                    return (
                        <div key={team.id} className="team-bar-card" aria-current={isActive ? 'step' : undefined}>
                            <strong>
                                <span className="game-token" style={{ backgroundColor: team.color }} />
                                <bdi>{team.name}</bdi>
                            </strong>
                            <span className="team-dist">
                                {remaining === 0 ? 'בסיום' : remaining === 1 ? 'צעד לסיום' : `עוד ${remaining} צעדים`}
                            </span>
                            <progress aria-label={`ההתקדמות של ${team.name}`} value={team.position}
                                max={boardSize - 1} style={{ '--team-color': team.color } as React.CSSProperties} />
                        </div>
                    );
                })}
            </div>
            <button className="game-action team-start" type="button"
                disabled={isRoundActive || isGameOver || current.position >= boardSize - 1}
                onClick={onStartRound}>
                <span aria-hidden="true">◀</span>
                {isStealRound ? 'התחלת סיבוב גניבה' : 'התחלת סיבוב'}
                {!isStealRound && <span className="turn-time">{roundDurationSeconds} שניות</span>}
            </button>
        </section>
    );
}
