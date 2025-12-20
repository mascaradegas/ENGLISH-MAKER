import { create } from 'zustand';

interface GameState {
    currentScene: 'boot' | 'game' | 'gameover';
    isAssetsLoaded: boolean;
    setAssetsLoaded: (loaded: boolean) => void;
    setScene: (scene: 'boot' | 'game' | 'gameover') => void;
}

export const useGameStore = create<GameState>((set) => ({
    currentScene: 'boot',
    isAssetsLoaded: false,
    setAssetsLoaded: (loaded) => set({ isAssetsLoaded: loaded }),
    setScene: (scene) => set({ currentScene: scene }),
}));
