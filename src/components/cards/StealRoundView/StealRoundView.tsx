import { useState } from 'react';

import { RoundTable } from '../RoundTable/RoundTable';
import { WordList } from '../WordList/WordList';
import { TeamTokenPicker } from '../TeamTokenPicker/TeamTokenPicker';
import { StealRoundSummary } from './StealRoundSummary/StealRoundSummary';

// Types
import type { TeamInfo } from '../CardRound.types';

// Constants
import { STEAL_ROUND_CARD_COUNT } from '../../settings/settings.constants';

// Styles
import './StealRoundView.css';

export interface StealCardResult {
    cardIndex: number;
    stolenByTeamId: string | null;
}

export interface StealRoundResult {
    results: StealCardResult[];
}

export interface StealRoundViewProps {
    cards: readonly string[][];
    teams: TeamInfo[];
    teamPosition: number;
    onRoundEnd: (result: StealRoundResult) => void;
    onClose?: () => void;
}

export const StealRoundView: React.FC<StealRoundViewProps> = ({
    cards,
    teams,
    teamPosition,
    onRoundEnd,
    onClose,
}) => {
    const [currentCardStep, setCurrentCardStep] = useState(0);
    const [results, setResults] = useState<StealCardResult[]>([]);
    const [cardIndices] = useState(() =>
        Array.from({ length: STEAL_ROUND_CARD_COUNT }, () =>
            Math.floor(Math.random() * cards.length)
        )
    );
    const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    const [showSummary, setShowSummary] = useState(false);

    const highlightedWordIndex = teamPosition % 8;
    const currentCardIndex = cardIndices[currentCardStep];
    const currentCard = cards[currentCardIndex];

    const handleTeamSelect = (teamId: string) => {
        setSelectedTeamId(teamId);
        const newResult: StealCardResult = {
            cardIndex: currentCardIndex,
            stolenByTeamId: teamId,
        };
        setResults(prev => [...prev, newResult]);
        setIsAnimating(true);

        setTimeout(() => {
            if (currentCardStep < STEAL_ROUND_CARD_COUNT - 1) {
                setCurrentCardStep(prev => prev + 1);
                setSelectedTeamId(null);
            } else {
                setShowSummary(true);
            }
            setIsAnimating(false);
        }, 300);
    };

    const handleSummaryConfirm = () => {
        onRoundEnd({ results });
        onClose?.();
    };

    const handleChangeResult = (index: number, teamId: string | null) => {
        setResults(prev => prev.map((r, i) =>
            i === index ? { ...r, stolenByTeamId: teamId } : r
        ));
    };

    if (showSummary) {
        return (
            <StealRoundSummary
                results={results}
                cards={cards}
                teams={teams}
                highlightedWordIndex={highlightedWordIndex}
                onChangeResult={handleChangeResult}
                onConfirm={handleSummaryConfirm}
            />
        );
    }

    return (
        <RoundTable
            title="סיבוב גניבה"
            header={
                <>
                    <h2>סיבוב גניבה</h2>
                    <div className="steal-round-progress" aria-hidden="true">
                        {cardIndices.map((_, index) => (
                            <span key={index} data-complete={index <= currentCardStep} />
                        ))}
                    </div>
                    <span role="status">קלף {currentCardStep + 1} מתוך {STEAL_ROUND_CARD_COUNT}</span>
                </>
            }
            actions={
                <TeamTokenPicker
                    teams={teams} selectedTeamId={selectedTeamId} onSelectTeam={handleTeamSelect}
                    locked={isAnimating}
                />
            }
        >
            <WordList words={currentCard} highlighted={highlightedWordIndex} />
        </RoundTable>
    );
};
