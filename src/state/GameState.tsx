import React, { useState, type ReactNode } from 'react';
import { DEFAULT_BOARD_SIZE, DEFAULT_ROUND_DURATION } from '../components/settings/settings.constants';
import {
    saveSessionGame,
    clearSessionGame,
    TTL_24_HOURS_MS,
    type PersistedGameState,
    type PersistedTeam
} from '../utils/sessionGame';

import { GameStateContext, type Team } from './useGameState';

export const GameStateProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [teams, setTeamsState] = useState<Team[]>([]);
    const [currentTeamIndex, setCurrentTeamIndex] = useState(0);
    const [boardSize, setBoardSizeState] = useState(DEFAULT_BOARD_SIZE);
    const [roundDurationSeconds, setRoundDurationSecondsState] = useState(DEFAULT_ROUND_DURATION);
    const [winnerTeamId, setWinnerTeamIdState] = useState<string | null>(null);

    const setTeams = (newTeams: Team[]) => {
        setTeamsState(newTeams);
        setCurrentTeamIndex(0);
    };

    const setBoardSize = (size: number) => {
        setBoardSizeState(size);
    };

    const setRoundDurationSeconds = (duration: number) => {
        setRoundDurationSecondsState(duration);
    };

    const setWinnerTeamId = (teamId: string | null) => {
        setWinnerTeamIdState(teamId);
    };

    const nextTeam = () => {
        if (teams.length === 0) return;
        setCurrentTeamIndex((prev) => (prev + 1) % teams.length);
    };

    const updateTeamPosition = (teamId: string, newPosition: number) => {
        setTeamsState((prev) =>
            prev.map((team) =>
                team.id === teamId ? { ...team, position: newPosition } : team
            )
        );
    };

    /**
     * Hydrate game state from persisted session
     */
    const hydrateFromPersistedGame = (persisted: PersistedGameState) => {
        const hydratedTeams: Team[] = persisted.teams.map((t: PersistedTeam) => ({
            id: t.id,
            name: t.name,
            color: t.color,
            position: t.position,
        }));

        setTeamsState(hydratedTeams);
        setCurrentTeamIndex(persisted.currentTeamIndex);
        setBoardSizeState(persisted.settings.boardSize);
        setRoundDurationSecondsState(persisted.settings.roundDurationSeconds);
        setWinnerTeamIdState(persisted.winnerTeamId ?? null);
    };

    /**
     * Create a snapshot of current game state for persistence
     */
    const getPersistedSnapshot = (): PersistedGameState => {
        const persistedTeams: PersistedTeam[] = teams.map((t) => ({
            id: t.id,
            name: t.name,
            color: t.color,
            position: t.position,
        }));

        return {
            version: 1,
            savedAt: Date.now(),
            expiresAt: Date.now() + TTL_24_HOURS_MS,
            settings: {
                roundDurationSeconds,
                boardSize,
            },
            teams: persistedTeams,
            currentTeamIndex,
            winnerTeamId,
        };
    };

    /**
     * Save current state to session storage
     */
    const saveToSession = (stealRoundsEnabled: boolean) => {
        if (teams.length === 0) return;
        const snapshot = getPersistedSnapshot();
        snapshot.settings.stealRoundsEnabled = stealRoundsEnabled;
        saveSessionGame(snapshot);
    };

    /**
     * Clear game state and session storage
     */
    const clearGame = () => {
        setTeamsState([]);
        setCurrentTeamIndex(0);
        setBoardSizeState(DEFAULT_BOARD_SIZE);
        setRoundDurationSecondsState(DEFAULT_ROUND_DURATION);
        setWinnerTeamIdState(null);
        clearSessionGame();
    };

    const value = {
        teams,
        currentTeamIndex,
        boardSize,
        roundDurationSeconds,
        winnerTeamId,
        setTeams,
        setBoardSize,
        setRoundDurationSeconds,
        setWinnerTeamId,
        nextTeam,
        updateTeamPosition,
        setCurrentTeamIndex,
        hydrateFromPersistedGame,
        getPersistedSnapshot,
        saveToSession,
        clearGame,
    };

    return (
        <GameStateContext.Provider value={value}>
            {children}
        </GameStateContext.Provider>
    );
};
