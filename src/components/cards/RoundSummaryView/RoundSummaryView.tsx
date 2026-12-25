import { RoundTable } from '../RoundTable/RoundTable';
import { TeamAward } from '../TeamAward/TeamAward';
import type { RoundHistoryItem, TeamInfo } from '../CardRound.types';
import { CARD_STATUS, UI_STRINGS } from '../CardRound.constants';

import './RoundSummaryView.css';

export interface RoundSummaryViewProps {
    roundHistory: RoundHistoryItem[];
    totalScore: number;
    cards: readonly string[][];
    onToggleItem: (index: number) => void;
    onClose: () => void;
    highlightedWordIndex: number;
    lastShownCard: RoundHistoryItem | null;
    teams: TeamInfo[];
    stealTeamId: string | null;
    onStealTeamChange: (value: string | null) => void;
}

export function RoundSummaryView({
    roundHistory,
    totalScore,
    cards,
    onToggleItem,
    onClose,
    highlightedWordIndex,
    lastShownCard,
    teams,
    stealTeamId,
    onStealTeamChange,
}: RoundSummaryViewProps) {
    return (
        <RoundTable
            title={UI_STRINGS.ROUND_SUMMARY_TITLE}
            header={
                <>
                    <h2>{UI_STRINGS.ROUND_SUMMARY_TITLE}</h2>
                    <div className="card-round-score">
                        {UI_STRINGS.SCORE_LABEL} <bdi aria-live="polite">{totalScore}</bdi>
                    </div>
                </>
            }
            actions={<button type="button" onClick={onClose} className="game-action">{UI_STRINGS.FINISH_TURN_BUTTON}</button>}
        >
            <div className="round-summary">
                {roundHistory.map((item, index) => {
                    const word = cards[item.cardIndex][highlightedWordIndex];
                    return (
                        <div key={index} className="round-summary__row">
                            <span>{word}</span>
                            <div className="round-summary__buttons" role="group" aria-label={word}>
                                {Object.values(CARD_STATUS).map(status => (
                                    <button key={status} type="button" className={`round-summary__${status}`}
                                        aria-label={status === CARD_STATUS.SUCCESS ? 'ניחשו נכון' : 'דילגו'}
                                        aria-pressed={item.status === status}
                                        onClick={() => item.status !== status && onToggleItem(index)}>
                                        {status === CARD_STATUS.SUCCESS ? UI_STRINGS.SUCCESS_ICON : UI_STRINGS.FAIL_ICON}
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
                {lastShownCard && (
                    <TeamAward
                        word={cards[lastShownCard.cardIndex][highlightedWordIndex]}
                        teams={teams} teamId={stealTeamId} onChange={onStealTeamChange}
                        label={UI_STRINGS.STOLEN_CARD_HEADER}
                    />
                )}
            </div>
        </RoundTable>
    );
}
