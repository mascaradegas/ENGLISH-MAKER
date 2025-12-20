/**
 * RuneScape-style XP Math
 * Implements a simplified version of the OSRS XP curve.
 * Formula: XP = (Level^3 + Level^2 * 50 + Level * 100) / 4
 */

export const getXpForLevel = (level: number): number => {
    if (level <= 1) return 0;
    // Classic exponential-ish growth
    return Math.floor((Math.pow(level, 3) + Math.pow(level, 2) * 50 + level * 100) / 4);
};

export const getLevelFromXp = (xp: number): number => {
    if (xp <= 0) return 1;

    // Binary search for the level (up to 99)
    let low = 1;
    let high = 99;
    let level = 1;

    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (getXpForLevel(mid) <= xp) {
            level = mid;
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }

    return level;
};

export const getTierXpMultiplier = (tier: number): number => {
    // Scaling rewards by tier
    const multipliers: Record<number, number> = {
        0: 1,   // Tier 1: Baseline
        1: 2.5, // Tier 2: 2.5x
        2: 5,   // Tier 3: 5x
        3: 10   // Tier 4: 10x (Mastery)
    };
    return multipliers[tier] || 1;
};
