import { TemplateComponent } from './types';

class TemplateRegistryClass {
    private templates: Map<string, TemplateComponent> = new Map();

    register(id: string, component: TemplateComponent): void {
        if (this.templates.has(id)) {
            console.warn(`[TemplateRegistry] Template "${id}" already registered. Overwriting.`);
        }
        this.templates.set(id, component);
    }

    get(id: string): TemplateComponent | undefined {
        return this.templates.get(id);
    }

    has(id: string): boolean {
        return this.templates.has(id);
    }

    getAllIds(): string[] {
        return Array.from(this.templates.keys());
    }

    unregister(id: string): boolean {
        return this.templates.delete(id);
    }
}

export const templateRegistry = new TemplateRegistryClass();
