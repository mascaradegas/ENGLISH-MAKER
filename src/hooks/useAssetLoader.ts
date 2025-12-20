import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/gameStore';
// import { Assets } from 'pixi.js';

export const useAssetLoader = () => {
    const setAssetsLoaded = useGameStore((state) => state.setAssetsLoaded);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadAssets = async () => {
            console.log('Starting Asset Loading...');

            // In the future: await Assets.init({ manifest });
            // await Assets.loadBundle('game');

            // Simulate loading for now
            await new Promise(resolve => setTimeout(resolve, 500));

            console.log('Assets Loaded');
            setAssetsLoaded(true);
            setLoading(false);
        };

        loadAssets();
    }, [setAssetsLoaded]);

    return loading;
};
