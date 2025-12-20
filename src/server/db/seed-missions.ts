import db from './connection.js';
import { PREDEFINED_MISSIONS } from './missions.js';

const seedMissions = () => {
    console.log('--- Starting Mission Seeding ---');

    for (const mission of PREDEFINED_MISSIONS) {
        try {
            const configJson = JSON.stringify(mission);

            // Check if game already exists
            const existing = db.prepare('SELECT id FROM games WHERE id = ?').get(mission.id);

            if (existing) {
                console.log(`[Update] Mission "${mission.title}" already exists. Updating configuration...`);
                db.prepare(`
                    UPDATE games 
                    SET title = ?, category = ?, template_id = ?, config_json = ?, is_public = 1
                    WHERE id = ?
                `).run(mission.title, mission.category, mission.templateId, configJson, mission.id);
            } else {
                console.log(`[Insert] Creating new mission: "${mission.title}"`);
                db.prepare(`
                    INSERT INTO games (id, title, category, template_id, config_json, is_public, owner_id)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `).run(mission.id, mission.title, mission.category, mission.templateId, configJson, 1, null);
            }
        } catch (error) {
            console.error(`[Error] Failed to seed mission "${mission.title}":`, error);
        }
    }

    console.log('--- Seeding Complete ---');
};

seedMissions();
process.exit(0);
