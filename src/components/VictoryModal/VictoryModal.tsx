import React from 'react';
import cards from '../../assets/benias-cards.webp';
import { useVictoryConfetti } from './useVictoryConfetti';
import './VictoryModal.css';

interface VictoryModalProps {
    opened: boolean;
    winnerTeam: { name: string; color: string } | null;
    onBackToHome: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
    opened,
    winnerTeam,
    onBackToHome
}) => {
    useVictoryConfetti({
        isActive: opened && !!winnerTeam,
        teamColor: winnerTeam?.color
    });

    if (!opened || !winnerTeam) return null;

    return (
        <div className="victory-overlay" role="dialog" aria-modal="true" aria-labelledby="win-title">
            <div className="victory-card game-paper">
                <img src={cards} alt="" />
                <h1 id="win-title">יש לנו ניצחון!</h1>
                <p>הקבוצה המנצחת</p>
                <strong>
                    <span className="game-token" style={{ backgroundColor: winnerTeam.color }} />
                    <bdi>{winnerTeam.name}</bdi>
                </strong>
                <button autoFocus className="game-action" onClick={onBackToHome}>
                    חזרה למסך הבית
                </button>
            </div>
        </div>
    );
};
