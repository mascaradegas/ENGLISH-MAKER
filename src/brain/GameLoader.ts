import { GameConfig, Question } from './types';

const SAMPLE_GAMES_PATH = '/games';

interface LoaderOptions {
    baseUrl?: string;
}

class GameLoaderClass {
    private baseUrl: string;
    private cache: Map<string, GameConfig> = new Map();

    constructor(options?: LoaderOptions) {
        this.baseUrl = options?.baseUrl || SAMPLE_GAMES_PATH;
    }

    async loadFromUrl(url: string): Promise<GameConfig> {
        const cached = this.cache.get(url);
        if (cached) return cached;

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Failed to load game: ${response.statusText}`);
            }
            const config = await response.json() as GameConfig;
            this.validateConfig(config);
            this.cache.set(url, config);
            return config;
        } catch (error) {
            throw new Error(`GameLoader error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    async loadById(gameId: string): Promise<GameConfig> {
        return this.loadFromUrl(`${this.baseUrl}/${gameId}.json`);
    }

    loadFromObject(config: GameConfig): GameConfig {
        this.validateConfig(config);
        return config;
    }

    private validateConfig(config: GameConfig): void {
        if (!config.id) throw new Error('Config missing: id');
        if (!config.title) throw new Error('Config missing: title');
        if (!config.templateId) throw new Error('Config missing: templateId');
        if (!Array.isArray(config.questions) || config.questions.length === 0) {
            throw new Error('Config must have at least one question');
        }
        config.questions.forEach((q: Question, i: number) => {
            if (!q.id) throw new Error(`Question ${i} missing: id`);
            if (!q.text) throw new Error(`Question ${i} missing: text`);
        });
    }

    clearCache(): void {
        this.cache.clear();
    }
}

export const gameLoader = new GameLoaderClass();
