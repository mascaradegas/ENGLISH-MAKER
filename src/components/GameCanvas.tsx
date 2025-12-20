import { useEffect, useRef } from 'react';
import { Application } from 'pixi.js';
import { useGameStore } from '@/store/gameStore';
import { useAssetLoader } from '@/hooks/useAssetLoader';

export const GameCanvas = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const appRef = useRef<Application | null>(null);
    const currentScene = useGameStore((state) => state.currentScene);
    const loading = useAssetLoader();

    useEffect(() => {
        // Only init if compatible container and not already initialized
        if (!containerRef.current || appRef.current) return;

        const initApp = async () => {
            const app = new Application();
            await app.init({
                background: '#1099bb',
                resizeTo: window,
                antialias: true,
                autoDensity: true,
                resolution: window.devicePixelRatio || 1,
            });

            // Double check ref hasn't been cleared (unmount)
            if (containerRef.current) {
                containerRef.current.appendChild(app.canvas);
                appRef.current = app;
                console.log('Pixi Application Initialized');
            } else {
                app.destroy();
            }
        };

        initApp();

        return () => {
            if (appRef.current) {
                console.log('Destroying Pixi Application');
                appRef.current.destroy({ removeView: true });
                appRef.current = null;
            }
        };
    }, []);

    // React to scene changes or game state updates here
    useEffect(() => {
        if (!appRef.current) return;
        console.log(`Current Scene: ${currentScene}`);
        // Here we would swap containers or update the stage based on React state
    }, [currentScene]);

    if (loading) {
        return <div style={{ color: 'white', textAlign: 'center', marginTop: '20%' }}>Loading Assets...</div>;
    }

    return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />;
};
