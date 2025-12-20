import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface UserProfile {
    id: string;
    username: string;
    avatar?: string;
    email?: string;
    level: number;
    xp: number;
    isAdmin: boolean;
    skills: Record<string, number>;
    completedMissions: string[];
    currentStreak: number;
    longestStreak: number;
    totalTimeSpent: number;
    perfectGamesCount: number;
    lastPlayedAt?: string;
}

interface UserState {
    profile: UserProfile | null;
    isAdmin: boolean;
    isAuthenticated: boolean;
    accessToken: string | null;

    // Actions
    setProfile: (profile: UserProfile | null) => void;
    setAuth: (isAuthenticated: boolean, token: string | null) => void;
    logout: () => void;
    updateLevel: (newLevel: number) => void;
    updateXp: (newXp: number) => void;
    updateSkillXp: (skillId: string, xpGained: number) => void;
    updateEnhancedStats: (updates: Partial<UserProfile>) => void;
    addCompletedMission: (missionId: string) => void;
}

export const useUserStore = create<UserState>()(
    persist(
        (set) => ({
            profile: null,
            isAdmin: false,
            isAuthenticated: false,
            accessToken: null,

            setProfile: (profile) => set({
                profile,
                isAdmin: profile?.isAdmin || false
            }),

            setAuth: (isAuthenticated, token) => set({
                isAuthenticated,
                accessToken: token
            }),

            logout: () => set({
                profile: null,
                isAdmin: false,
                isAuthenticated: false,
                accessToken: null
            }),

            updateLevel: (newLevel) => set((state) => ({
                profile: state.profile ? { ...state.profile, level: newLevel } : null
            })),
            updateXp: (newXp: number) => set((state) => ({
                profile: state.profile ? { ...state.profile, xp: newXp } : null
            })),
            updateSkillXp: (skillId, xpGained) => set((state) => {
                if (!state.profile) return state;
                const currentSkills = state.profile.skills || {};
                const currentXp = currentSkills[skillId] || 0;
                return {
                    profile: {
                        ...state.profile,
                        skills: {
                            ...currentSkills,
                            [skillId]: currentXp + xpGained
                        }
                    }
                };
            }),
            updateEnhancedStats: (updates) => set((state) => ({
                profile: state.profile ? { ...state.profile, ...updates } : null
            })),
            addCompletedMission: (missionId) => set((state) => {
                if (!state.profile) return state;
                const currentMissions = state.profile.completedMissions || [];
                if (currentMissions.includes(missionId)) return state;
                return {
                    profile: {
                        ...state.profile,
                        completedMissions: [...currentMissions, missionId]
                    }
                };
            }),
        }),
        {
            name: 'english-maker-user-storage',
            storage: createJSONStorage(() => localStorage),
        }
    )
);
