import React, { useRef, useLayoutEffect } from 'react';

interface ResponsiveTextProps {
    text: string;
    maxWidth: number;
    minFontSize?: number;
    maxFontSize?: number;
    className?: string;
    style?: React.CSSProperties;
}

/**
 * Text component that shrinks font size imperatively to fit within maxWidth.
 * Uses useLayoutEffect to adjust the font size directly on the DOM element before paint.
 */
export const ResponsiveText: React.FC<ResponsiveTextProps> = ({
    text,
    maxWidth,
    minFontSize = 10,
    maxFontSize = 16,
    className,
    style
}) => {
    const textRef = useRef<HTMLSpanElement>(null);

    useLayoutEffect(() => {
        const element = textRef.current;
        if (!element) return;

        // Start with max font size
        let currentSize = maxFontSize;
        element.style.fontSize = `${currentSize}px`;

        // Shrink until it fits or hits minimum
        while (element.scrollWidth > maxWidth && currentSize > minFontSize) {
            currentSize -= 1;
            element.style.fontSize = `${currentSize}px`;
        }
    }, [text, maxWidth, minFontSize, maxFontSize]);

    return (
        <span
            ref={textRef}
            className={className}
            style={{
                fontSize: `${maxFontSize}px`,
                ...style,
                display: 'inline-block',
                maxWidth: `${maxWidth}px`,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
            }}
        >
            {text}
        </span>
    );
};

