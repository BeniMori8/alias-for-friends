import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useGameState } from '../../../hooks/useGameState';
import { loadSessionGame, clearSessionGame } from '../../../utils/sessionGame';
import { DEFAULT_BOARD_SIZE, DEFAULT_ROUND_DURATION, DEFAULT_STEAL_ROUNDS_ENABLED } from '../../settings/settings.constants';
import type { TeamSettings } from '../../settings/settings.types';

interface NavigationState {
    roundDurationSeconds?: number;
    teams?: TeamSettings[];
    boardSize?: number;
    resumeSession?: boolean;
    stealRoundsEnabled?: boolean;
}

interface UseGameInitializationResult {
    isInitialized: boolean;
    stealRoundsEnabled: boolean;
    victoryTeam: { name: string; color: string } | null;
    setVictoryTeam: (team: { name: string; color: string } | null) => void;
}

/**
 * Computes the initial victory team from persisted state if a winner exists.
 * Called synchronously during initialization — no effect needed.
 */
const getInitialVictoryTeam = (
    state: NavigationState | undefined
): { name: string; color: string } | null => {
    // When resuming session, check for winner
    if (state?.resumeSession) {
        const persisted = loadSessionGame();
        if (persisted?.winnerTeamId) {
            const winner = persisted.teams.find(t => t.id === persisted.winnerTeamId);
            if (winner) return { name: winner.name, color: winner.color };
        }
        return null;
    }

    // New game from settings — no winner
    if (state?.teams && state.teams.length > 0) {
        return null;
    }

    // Fallback: try session
    const persisted = loadSessionGame();
    if (persisted?.winnerTeamId) {
        const winner = persisted.teams.find(t => t.id === persisted.winnerTeamId);
        if (winner) return { name: winner.name, color: winner.color };
    }

    return null;
};

const getInitialStealRoundsEnabled = (state: NavigationState | undefined): boolean => {
    if (state?.stealRoundsEnabled !== undefined) {
        return state.stealRoundsEnabled;
    }
    return DEFAULT_STEAL_ROUNDS_ENABLED;
};

export const useGameInitialization = (): UseGameInitializationResult => {
    const location = useLocation();
    const state = location.state as NavigationState | undefined;

    const [stealRoundsEnabled] = useState<boolean>(
        () => getInitialStealRoundsEnabled(state)
    );
    const [victoryTeam, setVictoryTeam] = useState<{ name: string; color: string } | null>(
        () => getInitialVictoryTeam(state)
    );

    const hasInitialized = useRef(false);
    const {
        teams,
        setTeams,
        setBoardSize,
        setRoundDurationSeconds,
        hydrateFromPersistedGame,
    } = useGameState();

    const isInitialized = teams.length > 0;

    useEffect(() => {
        if (hasInitialized.current) return;
        hasInitialized.current = true;

        // Check if we should resume from session
        if (state?.resumeSession) {
            const persisted = loadSessionGame();
            if (persisted) {
                hydrateFromPersistedGame(persisted);
                return;
            }
        }

        // Check if navigation state has teams (new game from settings)
        if (state?.teams && state.teams.length > 0) {
            clearSessionGame();
            const newTeams = state.teams.map(t => ({
                id: t.id.toString(),
                name: t.name,
                color: t.color,
                position: 0
            }));
            setTeams(newTeams);
            setBoardSize(state.boardSize ?? DEFAULT_BOARD_SIZE);
            setRoundDurationSeconds(state.roundDurationSeconds ?? DEFAULT_ROUND_DURATION);
            return;
        }

        // Fallback: try to restore from session
        const persisted = loadSessionGame();
        if (persisted) {
            hydrateFromPersistedGame(persisted);
            return;
        }

        // No session and no navigation state - use defaults
        const defaultTeams: TeamSettings[] = [
            { id: 1, name: 'קבוצה 1', color: '#FFD700' },
            { id: 2, name: 'קבוצה 2', color: '#228BE6' },
        ];
        setTeams(defaultTeams.map(t => ({
            id: t.id.toString(),
            name: t.name,
            color: t.color,
            position: 0
        })));
        setBoardSize(DEFAULT_BOARD_SIZE);
        setRoundDurationSeconds(DEFAULT_ROUND_DURATION);
    }, [state, setTeams, setBoardSize, setRoundDurationSeconds, hydrateFromPersistedGame]);

    return {
        isInitialized,
        stealRoundsEnabled,
        victoryTeam,
        setVictoryTeam,
    };
};

