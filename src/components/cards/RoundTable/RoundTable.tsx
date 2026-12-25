import { useEffect, useRef, type ReactNode } from 'react';

import '../CardRound.css';

interface RoundTableProps {
    title: string;
    header: ReactNode;
    children: ReactNode;
    actions: ReactNode;
}

export function RoundTable({ title, header, children, actions }: RoundTableProps) {
    const dialog = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const table = dialog.current;
        table?.showModal();
        return () => table?.close();
    }, []);

    return (
        <dialog ref={dialog} className="card-round-overlay game-table" dir="rtl"
            aria-label={title} onCancel={event => event.preventDefault()}>
            <div className="card-round-container">
                <header className="card-round-header">{header}</header>
                <div className="card-round-sheet game-paper">{children}</div>
                <div className="card-round-actions">{actions}</div>
            </div>
        </dialog>
    );
}
