// Card Round Constants

// View States
export const CARD_ROUND_VIEW = {
    GAME: 'game' as const,
    SUMMARY: 'summary' as const,
} as const;


// Card Status
export const CARD_STATUS = {
    SUCCESS: 'success' as const,
    FAIL: 'fail' as const,
} as const;


// Scoring
export const SCORE_VALUES = {
    SUCCESS: 1,
    FAIL: -1,
} as const;

// Timer
export const TIMER_CONSTANTS = {
    URGENT_THRESHOLD_SECONDS: 10,
    TIME_COMPLETE_THRESHOLD: 1,
    INTERVAL_MS: 1000,
} as const;

// Animation
export const ANIMATION_DELAYS = {
    CARD_CHANGE_MS: 150,
    CARD_REVEAL_MS: 150,
} as const;

export const UI_STRINGS = {
    SCORE_LABEL: 'נקודות',
    ROUND_SUMMARY_TITLE: 'סיכום התור',
    FINISH_TURN_BUTTON: 'סיום התור',
    SUCCESS_BUTTON: 'נכון',
    FAIL_BUTTON: 'דילוג',
    SUCCESS_ICON: '✓',
    FAIL_ICON: '✕',
    STOLEN_CARD_HEADER: 'המילה האחרונה',
} as const;
