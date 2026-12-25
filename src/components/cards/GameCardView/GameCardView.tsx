import { SandClock } from '../../SandClock/SandClock';
import { RoundTable } from '../RoundTable/RoundTable';
import { TeamTokenPicker } from '../TeamTokenPicker/TeamTokenPicker';
import { WordList } from '../WordList/WordList';
import type { CardStatus, TeamInfo } from '../CardRound.types';
import type { UseRoundTimerResult } from '../../../hooks/useRoundTimer';
import { CARD_STATUS, UI_STRINGS } from '../CardRound.constants';

import './GameCardView.css';

export interface GameCardViewProps {
    currentCard: string[];
    highlightedWordIndex: number;
    completedScore: number;
    isAnimating: boolean;
    roundDurationSeconds: number;
    timer: UseRoundTimerResult;
    teams: TeamInfo[];
    stealTeamId: string | null;
    stealLocked: boolean;
    onStealTeamSelect: (teamId: string) => void;
    onNextCard: (status: CardStatus) => void;
}

export function GameCardView({
    currentCard,
    highlightedWordIndex,
    completedScore,
    isAnimating,
    roundDurationSeconds,
    timer,
    teams,
    stealTeamId,
    stealLocked,
    onStealTeamSelect,
    onNextCard,
}: GameCardViewProps) {
    const { remainingSeconds, isTimeUp, isPaused, isUrgent, handleTogglePause } = timer;

    return (
        <RoundTable
            title="תור הסבר"
            header={
                <>
                    {isTimeUp ? (
                        <h2 role="status">הזמן נגמר!</h2>
                    ) : (
                        <button type="button" className="game-card-timer" onClick={handleTogglePause}
                            data-urgent={isUrgent} data-paused={isPaused}>
                            <SandClock totalSeconds={roundDurationSeconds} remainingSeconds={remainingSeconds} />
                            <span role="timer">{remainingSeconds} שנ׳</span>
                            <strong>{isPaused ? '▶ המשך' : 'Ⅱ עצירה'}</strong>
                        </button>
                    )}
                    <div className="card-round-score">
                        {UI_STRINGS.SCORE_LABEL} <bdi>{completedScore}</bdi>
                    </div>
                </>
            }
            actions={
                isTimeUp ? (
                    <TeamTokenPicker
                        teams={teams} selectedTeamId={stealTeamId} onSelectTeam={onStealTeamSelect}
                        locked={stealLocked}
                    />
                ) : (
                    <div className="game-card-scoring">
                        <button type="button" className="game-action game-card-scoring__correct"
                            onClick={() => !isAnimating && onNextCard(CARD_STATUS.SUCCESS)} aria-disabled={isAnimating}>
                            <span aria-hidden="true">✓</span> {UI_STRINGS.SUCCESS_BUTTON} <bdi>+1</bdi>
                        </button>
                        <button type="button" className="game-action game-action--secondary"
                            onClick={() => !isAnimating && onNextCard(CARD_STATUS.FAIL)} aria-disabled={isAnimating}>
                            {UI_STRINGS.FAIL_BUTTON} <bdi>−1</bdi>
                        </button>
                    </div>
                )
            }
        >
            <WordList words={currentCard} highlighted={highlightedWordIndex} />
        </RoundTable>
    );
}
