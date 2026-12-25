import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useGameState } from '../../../state/useGameState';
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

export function useGameInitialization() {
    const { state }: { state: NavigationState | null } = useLocation();
    const [saved] = useState(() => (state?.teams?.length && !state.resumeSession) ? null : loadSessionGame());
    const initialized = useRef(false);
    const {
        teams, winnerTeamId, setTeams, setWinnerTeamId, setBoardSize,
        setRoundDurationSeconds, hydrateFromPersistedGame,
    } = useGameState();

    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;
        if (saved) {
            hydrateFromPersistedGame(saved);
        } else {
            clearSessionGame();
            const initialTeams: TeamSettings[] = state?.teams?.length ? state.teams : [
                { id: 1, name: 'קבוצה 1', color: '#FFD700' },
                { id: 2, name: 'קבוצה 2', color: '#228BE6' },
            ];
            setTeams(initialTeams.map(team => ({ ...team, id: String(team.id), position: 0 })));
            setWinnerTeamId(null);
            setBoardSize(state?.boardSize ?? DEFAULT_BOARD_SIZE);
            setRoundDurationSeconds(state?.roundDurationSeconds ?? DEFAULT_ROUND_DURATION);
        }
    }, [saved, state, hydrateFromPersistedGame, setTeams, setWinnerTeamId, setBoardSize, setRoundDurationSeconds]);

    return {
        isInitialized: teams.length > 0,
        stealRoundsEnabled: saved?.settings.stealRoundsEnabled ?? state?.stealRoundsEnabled ?? DEFAULT_STEAL_ROUNDS_ENABLED,
        victoryTeam: teams.find(team => team.id === winnerTeamId) ?? null,
    };
}
