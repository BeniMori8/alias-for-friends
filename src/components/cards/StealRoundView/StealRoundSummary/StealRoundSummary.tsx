import { RoundTable } from '../../RoundTable/RoundTable';
import { TeamAward } from '../../TeamAward/TeamAward';
import type { TeamInfo } from '../../CardRound.types';
import type { StealCardResult } from '../StealRoundView';
import { UI_STRINGS } from '../../CardRound.constants';

import '../../RoundSummaryView/RoundSummaryView.css';

interface StealRoundSummaryProps {
    results: StealCardResult[];
    cards: readonly string[][];
    teams: TeamInfo[];
    highlightedWordIndex: number;
    onChangeResult: (index: number, teamId: string | null) => void;
    onConfirm: () => void;
}

export function StealRoundSummary({
    results, cards, teams, highlightedWordIndex, onChangeResult, onConfirm,
}: StealRoundSummaryProps) {
    return (
        <RoundTable
            title="סיכום סיבוב גניבה"
            header={<h2>סיכום סיבוב גניבה</h2>}
            actions={<button type="button" onClick={onConfirm} className="game-action">{UI_STRINGS.FINISH_TURN_BUTTON}</button>}
        >
            <div className="round-summary">
                {results.map((result, index) => (
                    <TeamAward
                        key={index}
                        word={cards[result.cardIndex][highlightedWordIndex]}
                        teams={teams}
                        teamId={result.stolenByTeamId}
                        onChange={teamId => onChangeResult(index, teamId)}
                    />
                ))}
            </div>
        </RoundTable>
    );
}
