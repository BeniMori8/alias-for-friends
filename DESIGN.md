# Benias

Hebrew-speaking groups play on a shared phone or in separate browser seats. Keep the active word and the scoring controls readable at a glance while the timer runs. Use RTL for Hebrew and LTR for the Benias wordmark and room codes.

## Tabletop theme

The game box opens with three illustrated cards and a tilted wordmark. Reserve the largest illustration for the access gate and mode selection. Keep setup panels and word cards quiet enough for scanning. Preserve the board’s team colors and use a numbered highlight for the target word.

Use the shared properties in src/index.css for the crimson table (--game-red), cream paper (--game-paper), dark ink (--game-ink), gold action and target (--game-gold), and shadow (--game-shadow). Use --game-type for Fredoka display text. Share the game-table, game-paper and game-action classes across screens. Keep Hebrew controls keyboard accessible, let phrases wrap on small phones and respect reduced motion.

## Playing surfaces

Use the shared .game-table pattern for the table and .game-token for the same team identity in setup, scoring and standings. The path and pieces share one coordinate system. On portrait phones rotate the local track as a unit and keep its lettering upright. Show the turn owner and word number before the timer starts. Keep the other teams’ positions separate from the start action.

Use cream score sheets, the same gold highlight for target words across both modes and distinct labels for correct and skip controls. The local timer pauses from the clock. Multiplayer spectators see the board and scores while the explainer has the card. Use Mantine Select for the illustrated team palette and native selection for score corrections. Keep celebratory effects optional through reduced motion.
