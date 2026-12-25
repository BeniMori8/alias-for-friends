import './WordList.css';

interface WordListProps {
    words: readonly string[];
    highlighted: number;
}

export function WordList({ words, highlighted }: WordListProps) {
    return (
        <ol className="round-words" aria-label="מילים בקלף">
            {words.map((word, index) => (
                <li key={index} aria-current={index === highlighted}>
                    <span>{index + 1}</span>
                    {word}
                </li>
            ))}
        </ol>
    );
}
