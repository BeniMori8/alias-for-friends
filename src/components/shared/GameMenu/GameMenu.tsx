import type { ReactNode } from 'react';
import cards from '../../../assets/benias-cards.webp';
import './GameMenu.css';

export function GameMenu({ children }: { children: ReactNode }) {
    return (
        <main className="game-menu game-table">
            <header className="game-menu__brand">
                <img src={cards} width="960" height="640" alt="" />
                <h1 dir="ltr">Benias</h1>
                <p>מסבירים במילים אחרות. מנחשים ביחד!</p>
            </header>
            <div className="game-menu__panel game-paper">{children}</div>
        </main>
    );
}
