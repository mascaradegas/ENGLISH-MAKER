type EventCallback<T = unknown> = (data: T) => void;

export enum GameEvent {
    GAME_START = 'GAME_START',
    QUESTION_ANSWERED = 'QUESTION_ANSWERED',
    GAME_COMPLETE = 'GAME_COMPLETE',
    GAME_ERROR = 'GAME_ERROR',
}

class EventBusClass {
    private listeners: Map<string, Set<EventCallback>> = new Map();

    on<T = unknown>(event: GameEvent | string, callback: EventCallback<T>): () => void {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event)!.add(callback as EventCallback);

        // Return unsubscribe function
        return () => this.off(event, callback);
    }

    off<T = unknown>(event: GameEvent | string, callback: EventCallback<T>): void {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            callbacks.delete(callback as EventCallback);
        }
    }

    emit<T = unknown>(event: GameEvent | string, data?: T): void {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            callbacks.forEach(cb => {
                try {
                    cb(data);
                } catch (error) {
                    console.error(`[EventBus] Error in listener for ${event}:`, error);
                }
            });
        }
    }

    once<T = unknown>(event: GameEvent | string, callback: EventCallback<T>): () => void {
        const wrapper: EventCallback<T> = (data) => {
            this.off(event, wrapper);
            callback(data);
        };
        return this.on(event, wrapper);
    }

    clear(event?: GameEvent | string): void {
        if (event) {
            this.listeners.delete(event);
        } else {
            this.listeners.clear();
        }
    }
}

export const eventBus = new EventBusClass();
