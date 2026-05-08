// Mood-driven particle weather effects. Each mood maps to a Phaser
// particle emitter rendered above the room background but below the buddy.
//
// Phaser's particle system needs a texture; rather than ship art for each
// kind of particle, we generate them programmatically once and cache the
// texture keys via ensureParticleTextures(scene).

function ensureParticleTextures(scene) {
    if (!scene.textures.exists('particle_rain')) {
        const g = scene.add.graphics();
        g.fillStyle(0x4a78b8, 1);
        g.fillRect(0, 0, 3, 18);
        g.generateTexture('particle_rain', 3, 18);
        g.destroy();
    }
    if (!scene.textures.exists('particle_spark')) {
        const g = scene.add.graphics();
        g.fillStyle(0xffe066, 1);
        g.fillCircle(6, 6, 6);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(6, 6, 3);
        g.generateTexture('particle_spark', 12, 12);
        g.destroy();
    }
    if (!scene.textures.exists('particle_mote')) {
        const g = scene.add.graphics();
        g.fillStyle(0xffc070, 1);
        g.fillCircle(4, 4, 4);
        g.generateTexture('particle_mote', 8, 8);
        g.destroy();
    }
}

// Create a particle emitter matched to the mood's atmosphere. Returns the
// emitter manager (so the caller can destroy/setDepth as needed) or null
// when the mood has no particle effect.
function createWeatherParticles(scene, moodId) {
    ensureParticleTextures(scene);
    const atmos = MOOD_TO_ROOM[moodId] ?? 'default';

    if (atmos === 'rainy') {
        const emitter = scene.add.particles(0, 0, 'particle_rain', {
            x: { min: 0, max: CANVAS_WIDTH },
            y: -20,
            lifespan: 1100,
            speedY: { min: 500, max: 700 },
            speedX: { min: -20, max: -5 },
            scale: { start: 1, end: 1 },
            alpha: { start: 0.85, end: 0.4 },
            quantity: 3,
            frequency: 40,
        });
        return emitter;
    }
    if (atmos === 'sunny') {
        const emitter = scene.add.particles(0, 0, 'particle_spark', {
            x: { min: 0, max: CANVAS_WIDTH },
            y: { min: 80, max: CANVAS_HEIGHT - 100 },
            lifespan: 1800,
            speedY: { min: -25, max: 10 },
            speedX: { min: -15, max: 15 },
            scale: { start: 1, end: 0 },
            alpha: { start: 1, end: 0 },
            quantity: 1,
            frequency: 180,
        });
        return emitter;
    }
    if (atmos === 'sunset') {
        const emitter = scene.add.particles(0, 0, 'particle_mote', {
            x: { min: 0, max: CANVAS_WIDTH },
            y: { min: 0, max: CANVAS_HEIGHT - 200 },
            lifespan: 4500,
            speedY: { min: 10, max: 28 },
            speedX: { min: -10, max: 10 },
            scale: { start: 1, end: 0.5 },
            alpha: { start: 0.85, end: 0 },
            quantity: 1,
            frequency: 220,
        });
        return emitter;
    }
    return null;
}
