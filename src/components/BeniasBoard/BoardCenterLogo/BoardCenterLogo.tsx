import cards from '../../../assets/benias-cards.webp';
import './BoardCenterLogo.css';

export function BoardCenterLogo() {
    return (
        <div className="benias-board-logo-container">
            <div className="benias-board-logo-bg">
                <img src={cards} alt="" />
                <span dir="ltr" className="benias-board-logo-text">Benias</span>
            </div>
        </div>
    );
}
