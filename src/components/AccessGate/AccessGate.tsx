import React, { useState } from 'react';
import { PasswordInput } from '@mantine/core';
import { GameMenu } from '../shared/GameMenu/GameMenu';
import { isAccessAuthValid, setAccessAuth, TTL_7_DAYS_MS } from '../../utils/accessAuth';
import { ACCESS_PASSWORD } from '../../config/access';
import './AccessGate.css';

export interface AccessGateProps {
    children: React.ReactNode;
}

export const AccessGate: React.FC<AccessGateProps> = ({ children }) => {
    const [isAuthed, setIsAuthed] = useState(isAccessAuthValid);
    const [password, setPassword] = useState<string>('');
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (password === ACCESS_PASSWORD) {
            setAccessAuth(TTL_7_DAYS_MS);
            setIsAuthed(true);
            setError(null);
        } else {
            setError('הסיסמה שגויה. נסו שוב.');
        }
    };

    if (isAuthed) {
        return <>{children}</>;
    }

    return (
        <GameMenu>
            <form className="access-gate" onSubmit={handleSubmit} noValidate>
                <PasswordInput
                    label="סיסמה למשחק"
                    placeholder="הקלידו את הסיסמה"
                    autoComplete="current-password"
                    value={password}
                    onChange={event => {
                        setPassword(event.currentTarget.value);
                        setError(null);
                    }}
                    visibilityToggleButtonProps={{ 'aria-label': 'הצגה או הסתרה של הסיסמה' }}
                    error={error}
                    size="lg"
                    radius="md"
                />
                <button type="submit" className="game-action">
                    כניסה למשחק
                    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"
                        fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 12H4m7-7-7 7 7 7" />
                    </svg>
                </button>
            </form>
        </GameMenu>
    );
};
