import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { eventBus, GameEvent } from '../brain/EventBus';
import { GameState, GameConfig } from '../brain/types';

interface UserStats {
    totalXp: number;
    gamesPlayed: number;
    totalCorrectAnswers: number;
    totalQuestionsAttempted: number;
    averageAccuracy: number;
}

interface StatsState {
    stats: UserStats;

    // Actions
    addGameResult: (result: GameState, config: GameConfig) => void;
    resetStats: () => void;
}

const INITIAL_STATS: UserStats = {
    totalXp: 0,
    gamesPlayed: 0,
    totalCorrectAnswers: 0,
    totalQuestionsAttempted: 0,
    averageAccuracy: 0,
};

export const useStatsStore = create<StatsState>()(
    persist(
        (set) => ({
            stats: INITIAL_STATS,

            addGameResult: (result, config) => set((state) => {
                const newGamesPlayed = state.stats.gamesPlayed + 1;
                const newTotalCorrect = state.stats.totalCorrectAnswers + result.score;
                const newTotalAttempted = state.stats.totalQuestionsAttempted + result.answers.length;

                // 10 XP per correct answer
                const xpGained = result.score * 10;

                // Track skill XP if category is present
                const category = config?.category || 'general';

                // Game metrics
                const timeTaken = (result.endTime || 0) - (result.startTime || 0);
                const isPerfect = (result.score === result.answers.length) && result.answers.length > 0;

                // We use dynamic import for useUserStore to avoid circular dependency
                import('./useUserStore').then((store) => {
                    const userStore = store.useUserStore;
                    const profile = userStore.getState().profile;
                    if (!profile) return;

                    // Streak logic
                    const now = new Date();
                    const lastPlayed = profile.lastPlayedAt ? new Date(profile.lastPlayedAt) : null;
                    let currentStreak = profile.currentStreak || 0;
                    let longestStreak = profile.longestStreak || 0;

                    if (lastPlayed) {
                        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                        const last = new Date(lastPlayed.getFullYear(), lastPlayed.getMonth(), lastPlayed.getDate());
                        const diffTime = today.getTime() - last.getTime();
                        const diffDays = diffTime / (1000 * 60 * 60 * 24);

                        if (diffDays === 1) {
                            currentStreak += 1;
                        } else if (diffDays > 1) {
                            currentStreak = 1;
                        }
                    } else {
                        currentStreak = 1;
                    }

                    if (currentStreak > longestStreak) longestStreak = currentStreak;

                    userStore.getState().updateSkillXp(category, xpGained);
                    userStore.getState().updateXp((profile.xp || 0) + xpGained);
                    userStore.getState().updateEnhancedStats({
                        currentStreak,
                        longestStreak,
                        lastPlayedAt: now.toISOString(),
                        totalTimeSpent: (profile.totalTimeSpent || 0) + timeTaken,
                        perfectGamesCount: (profile.perfectGamesCount || 0) + (isPerfect ? 1 : 0)
                    });
                });

                const newAccuracy = newTotalAttempted > 0
                    ? (newTotalCorrect / newTotalAttempted) * 100
                    : 0;

                return {
                    stats: {
                        totalXp: state.stats.totalXp + xpGained,
                        gamesPlayed: newGamesPlayed,
                        totalCorrectAnswers: newTotalCorrect,
                        totalQuestionsAttempted: newTotalAttempted,
                        averageAccuracy: newAccuracy,
                    }
                };
            }),

            resetStats: () => set({ stats: INITIAL_STATS }),
        }),
        {
            name: 'english-maker-stats-storage',
            storage: createJSONStorage(() => localStorage),
        }
    )
);

// Subscribe to game completion events
eventBus.on(GameEvent.GAME_COMPLETE, (payload: any) => {
    const { state, config } = payload;
    useStatsStore.getState().addGameResult(state, config);
});
