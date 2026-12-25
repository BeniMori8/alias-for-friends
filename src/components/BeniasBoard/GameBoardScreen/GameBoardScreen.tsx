import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BeniasBoard } from '../BeniasBoard';
import { CardRound } from '../../cards/CardRound';
import { StealRoundView } from '../../cards/StealRoundView/StealRoundView';
import { TeamBar } from '../../TeamBar/TeamBar';
import { BENIAS_CARDS } from '../../../consts/BeniasCards';
import { useGameState } from '../../../state/useGameState';
import { isStealCell } from '../types';
import './GameBoardScreen.css';
import { VictoryModal } from '../../VictoryModal/VictoryModal';
import { useGameInitialization } from './useGameInitialization';
import { useTeamMovement } from './useTeamMovement';
import { createHandleRoundEnd, createHandleStealRoundEnd } from './roundHandlers';

export const GameBoardScreen: React.FC = () => {
    const [showCardRound, setShowCardRound] = useState(false);
    const [showStealRound, setShowStealRound] = useState(false);

    const navigate = useNavigate();
    const { isInitialized, stealRoundsEnabled, victoryTeam } = useGameInitialization();
    const { animateTeamMovement } = useTeamMovement();
    const [isScoring, setIsScoring] = useState(false);
    const {
        teams,
        currentTeamIndex,
        boardSize,
        roundDurationSeconds,
        nextTeam,
        saveToSession,
        setWinnerTeamId,
    } = useGameState();

    // Auto-save to session when game state changes
    useEffect(() => {
        if (!isInitialized || isScoring) return;
        saveToSession(stealRoundsEnabled);
    }, [saveToSession, isInitialized, isScoring, stealRoundsEnabled]);

    const handlerDeps = {
        teams,
        setShowCardRound,
        setShowStealRound,
        animateTeamMovement,
        showVictoryModalHandler: (team: { id: string }) => setWinnerTeamId(team.id),
        nextTeam,
    };

    const handleRoundEnd = createHandleRoundEnd(handlerDeps);
    const handleStealRoundEnd = createHandleStealRoundEnd(handlerDeps);

    const currentTeam = teams[currentTeamIndex];
    const isStealRound = !!currentTeam && stealRoundsEnabled && isStealCell(currentTeam.position, boardSize);

    const finishRound = async (applyScore: () => Promise<void>) => {
        setIsScoring(true);
        try {
            await applyScore();
        } finally {
            setIsScoring(false);
        }
    };

    const handleStartRound = () => {
        if (!victoryTeam) {
            if (isStealRound) {
                setShowStealRound(true);
            } else {
                setShowCardRound(true);
            }
        }
    };

    const handleBackToHome = () => navigate('/');

    const teamInfoForCardRound = teams.map(t => ({ id: t.id, name: t.name, color: t.color }));
    const activeTeamId = teams[currentTeamIndex]?.id ?? '';

    return (
        <div className="game-board-screen game-table" data-steal={stealRoundsEnabled}>
            <header className="board-turn">
                <div className="board-turn__word">
                    מילה <b>{(currentTeam?.position ?? 0) % BENIAS_CARDS[0].length + 1}</b>
                </div>
                <h1 aria-live="polite">{isScoring ? 'מעדכנים ניקוד…' : <>התור של <bdi>{currentTeam?.name}</bdi></>}</h1>
                <button disabled={isScoring} onClick={handleBackToHome}>בית ←</button>
            </header>
            <BeniasBoard
                teams={teams.map(t => ({
                    id: parseInt(t.id),
                    name: t.name,
                    color: t.color,
                    position: t.position
                }))}
                boardSize={boardSize}
            />

            <TeamBar
                onStartRound={handleStartRound}
                isRoundActive={showCardRound || showStealRound || isScoring}
                isGameOver={!!victoryTeam}
                isStealRound={isStealRound}
            />

            {showCardRound && !victoryTeam && (
                <CardRound
                    cards={BENIAS_CARDS}
                    roundDurationSeconds={roundDurationSeconds}
                    teams={teamInfoForCardRound}
                    activeTeamId={activeTeamId}
                    onRoundEnd={result => finishRound(() => handleRoundEnd(result))}
                    onClose={() => setShowCardRound(false)}
                    teamPosition={teams[currentTeamIndex]?.position || 0}
                />
            )}

            {showStealRound && !victoryTeam && (
                <StealRoundView
                    cards={BENIAS_CARDS}
                    teams={teamInfoForCardRound}
                    teamPosition={teams[currentTeamIndex]?.position || 0}
                    onRoundEnd={result => finishRound(() => handleStealRoundEnd(result))}
                    onClose={() => setShowStealRound(false)}
                />
            )}

            <VictoryModal
                opened={!!victoryTeam}
                winnerTeam={victoryTeam}
                onBackToHome={handleBackToHome}
            />
        </div>
    );
};
