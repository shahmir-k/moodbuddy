// Loads all art, runs chroma-key on character sprites, then routes the user
// to CharacterCreator (first run) or Home (returning).

class PreloadScene extends Phaser.Scene {
    constructor() { super('Preload'); }

    preload() {
        // Progress bar
        const w = CANVAS_WIDTH, h = CANVAS_HEIGHT;
        this.add.rectangle(w / 2, h / 2, w, h, 0xfaf3e7);
        this.add.text(w / 2, h / 2 - 60, 'moodbuddy', {
            fontFamily: 'Arial', fontSize: '36px', fontStyle: 'bold', color: '#444',
        }).setOrigin(0.5);
        const barBg = this.add.rectangle(w / 2, h / 2 + 20, 320, 18, 0xddd2bf);
        const bar = this.add.rectangle(w / 2 - 160, h / 2 + 20, 4, 14, 0x4a90e2)
            .setOrigin(0, 0.5);
        this.load.on('progress', (p) => { bar.width = 4 + 312 * p; });

        // Backgrounds (no chroma-key needed)
        for (const room of Object.values(ROOMS)) {
            this.load.image(room.key, room.file);
        }

        // Looks: load raw, chroma-key in create() to a "_clean" key.
        for (const look of Object.values(LOOKS)) {
            this.load.image(look.key + '_raw', look.file);
        }
        // Optional unlock-rule sprites (outfits + decor). Outfits get
        // chroma-keyed in create(); decor sprites also need it since their
        // generated backgrounds are white.
        for (const rule of UNLOCK_RULES) {
            if (rule.file) {
                this.load.image(rule.id + '_raw', rule.file);
            }
        }
        this.load.on('loaderror', (file) => {
            console.warn('Skipped missing asset', file.key, file.src);
        });
    }

    create() {
        // Chroma-key all loaded character sprites.
        for (const look of Object.values(LOOKS)) {
            const rawKey = look.key + '_raw';
            if (this.textures.exists(rawKey)) {
                chromaKeyEdgeWhite(this, rawKey, look.key);
            }
        }
        for (const rule of UNLOCK_RULES) {
            const rawKey = rule.id + '_raw';
            if (this.textures.exists(rawKey)) {
                chromaKeyEdgeWhite(this, rawKey, rule.id);
            }
        }

        const state = Storage.load();
        if (!state.buddy) this.scene.start('CharacterCreator');
        else this.scene.start('Home');
    }
}
