import { useId } from 'react';

import { SAND_CLOCK_PATHS } from '../../assets/SandClockAssets';
import { SAND_CLOCK_DIMENSIONS, SVG_COORDS } from './SandClock.constants';

import './SandClock.css';

interface SandClockProps {
    totalSeconds: number;
    remainingSeconds: number;
}

export function SandClock({ totalSeconds, remainingSeconds }: SandClockProps) {
    const clipId = useId();
    const fraction = remainingSeconds / totalSeconds;
    const topHeight = fraction * SAND_CLOCK_DIMENSIONS.CHAMBER_HEIGHT;
    const bottomHeight = (1 - fraction) * SAND_CLOCK_DIMENSIONS.CHAMBER_HEIGHT;

    return (
        <svg viewBox="0 0 100 160" className="sand-clock-container" aria-hidden="true">
            <defs>
                <clipPath id={clipId}>
                    <path d={SAND_CLOCK_PATHS.GLASS_CLIP_PATH} />
                </clipPath>
            </defs>
            <path d={SAND_CLOCK_PATHS.GLASS_FRAME} fill="white" stroke="var(--game-ink)" strokeWidth="8" />
            <g clipPath={`url(#${clipId})`} fill="currentColor">
                <rect width="100" y={SVG_COORDS.TOP_SAND_Y_OFFSET - topHeight} height={topHeight} />
                <rect width="100" y={SVG_COORDS.BOTTOM_SAND_Y_BASE - bottomHeight} height={bottomHeight} />
                {remainingSeconds > 0 && (
                    <line x1={SVG_COORDS.STREAM_X} x2={SVG_COORDS.STREAM_X}
                        y1={SVG_COORDS.STREAM_Y_START} y2={SVG_COORDS.STREAM_Y_END}
                        stroke="currentColor" strokeWidth="5" strokeDasharray="4 2" className="sand-stream" />
                )}
            </g>
            <path d={SAND_CLOCK_PATHS.TOP_HIGHLIGHT} fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" />
            <path d={SAND_CLOCK_PATHS.BOTTOM_HIGHLIGHT} fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" />
            <path d="M4 5H96 M4 155H96" stroke="var(--game-ink)" strokeWidth="12" strokeLinecap="round" />
        </svg>
    );
}
