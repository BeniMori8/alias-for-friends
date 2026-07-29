import { createContext } from 'react';
import type { PersistedGameState } from '../utils/sessionGame';

export interface Team {
    id: string;
    name: string;
    color: string;
    position: number;
}

export interface GameState {
    teams: Team[];
    currentTeamIndex: number;
    boardSize: number;
    roundDurationSeconds: number;
    winnerTeamId: string | null;
    setTeams: (teams: Team[]) => void;
    setBoardSize: (size: number) => void;
    setRoundDurationSeconds: (duration: number) => void;
    setWinnerTeamId: (teamId: string | null) => void;
    nextTeam: () => void;
    updateTeamPosition: (teamId: string, newPosition: number) => void;
    setCurrentTeamIndex: (index: number) => void;
    // Session persistence methods
    hydrateFromPersistedGame: (persisted: PersistedGameState) => void;
    getPersistedSnapshot: () => PersistedGameState;
    saveToSession: () => void;
    clearGame: () => void;
}

export const GameStateContext = createContext<GameState | undefined>(undefined);
