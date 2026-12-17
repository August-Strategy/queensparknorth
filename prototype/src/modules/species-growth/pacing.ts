// How much scrolling Growing trees takes, in screens (viewport heights). Shared by the markup
// (the track's height) and the script (where each tree starts), so tuning is one number here.
//
//   LEAD             the first tree grows in over this much scroll once the section is in place
//   SCREENS_PER_TREE each change from one tree to the next; within it the tree holds for the
//                    first and last 12% and the grain hand-off runs in between (species-growth.ts)
//
// Total scroll through the pinned stage: LEAD + SCREENS_PER_TREE × (trees − 1).
// Was 1.2 + 2.2 × 6 = 14.4 screens; now 0.8 + 1.2 × 6 = 8 screens.
export const LEAD = 0.8
export const SCREENS_PER_TREE = 1.2
