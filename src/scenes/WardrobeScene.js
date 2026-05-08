// Wardrobe: equip outfits (single-select) and toggle decor (multi-select).
// Locked items show as 🔒 with their hint; unlocked-without-art as 🎁.

class WardrobeScene extends Phaser.Scene {
    constructor() { super('Wardrobe'); }

    create() {
        const state = Storage.load();

        this.add.image(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, roomKeyForMood(Storage.lastMood()))
            .setDisplaySize(CANVAS_WIDTH, CANVAS_HEIGHT)
            .setAlpha(0.4);
        this.add.rectangle(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 0xfaf3e7, 0.6).setOrigin(0);

        this.add.text(CANVAS_WIDTH / 2, 30, 'Wardrobe', {
            fontFamily: 'Arial', fontSize: '28px', fontStyle: 'bold', color: '#333',
        }).setOrigin(0.5);

        // Buddy preview on the left
        this.buddy = new Buddy(this, 180, CANVAS_HEIGHT - 60, state.buddy.lookId, {
            height: 300, mood: Storage.lastMood(),
        });

        // Two sections: outfits (top) and decor (bottom).
        const sectionX = 380;
        const cellW = 90, cellH = 90, gap = 8;
        const cols = 4;

        // Outfits header + grid
        this.add.text(sectionX, 70, 'Outfits', {
            fontFamily: 'Arial', fontSize: '16px', fontStyle: 'bold', color: '#333',
        });
        const outfits = this.collectOutfits(state);
        outfits.forEach((item, i) => {
            const col = i % cols, row = Math.floor(i / cols);
            const x = sectionX + col * (cellW + gap) + cellW / 2;
            const y = 90 + row * (cellH + gap) + cellH / 2;
            this.makeItemCell(item, x, y, state, 'outfit');
        });

        // Compute Y for decor header below the outfits grid.
        const outfitRows = Math.ceil(outfits.length / cols);
        const decorY0 = 90 + outfitRows * (cellH + gap) + 14;
        this.add.text(sectionX, decorY0, 'Decor', {
            fontFamily: 'Arial', fontSize: '16px', fontStyle: 'bold', color: '#333',
        });
        const decor = this.collectDecor(state);
        decor.forEach((item, i) => {
            const col = i % cols, row = Math.floor(i / cols);
            const x = sectionX + col * (cellW + gap) + cellW / 2;
            const y = decorY0 + 22 + row * (cellH + gap) + cellH / 2;
            this.makeItemCell(item, x, y, state, 'decor');
        });

        makeButton(this, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 28, '← Back', {
            width: 160, height: 40, fill: 0x999999, fillHover: 0xbbbbbb,
            onClick: () => this.scene.start('Home'),
        });
    }

    collectOutfits(state) {
        const items = [];
        for (const id of STARTER_LOOK_IDS) {
            items.push({
                id, name: LOOKS[id].name, key: LOOKS[id].key,
                unlocked: true, hint: null,
            });
        }
        for (const rule of OUTFIT_RULES) {
            items.push({
                id: rule.id, name: rule.name,
                key: this.textures.exists(rule.id) ? rule.id : null,
                unlocked: state.unlocks.includes(rule.id), hint: rule.hint,
            });
        }
        return items;
    }

    collectDecor(state) {
        return DECOR_RULES.map(rule => ({
            id: rule.id, name: rule.name,
            key: this.textures.exists(rule.id) ? rule.id : null,
            unlocked: state.unlocks.includes(rule.id), hint: rule.hint,
        }));
    }

    makeItemCell(item, x, y, state, kind) {
        const equipped = kind === 'outfit'
            ? state.buddy.lookId === item.id
            : (state.equippedDecor || []).includes(item.id);

        const cellSize = 80;
        const bg = this.add.rectangle(x, y, cellSize, cellSize, equipped ? 0xfff2ad : 0xffffff)
            .setStrokeStyle(equipped ? 3 : 2, equipped ? 0xff9b00 : 0x222222);

        let label;
        if (item.unlocked && item.key) {
            const thumb = this.add.sprite(x, y - 4, item.key);
            thumb.setScale(58 / thumb.height);
            label = item.name;
        } else if (item.unlocked) {
            this.add.text(x, y - 4, '🎁', { fontSize: '30px' }).setOrigin(0.5);
            label = item.name;
        } else {
            this.add.text(x, y - 4, '🔒', { fontSize: '30px' }).setOrigin(0.5);
            label = item.hint ?? 'Locked';
        }

        this.add.text(x, y + 30, label, {
            fontFamily: 'Arial', fontSize: '9px',
            color: (item.unlocked && item.key) ? '#222' : '#888',
            wordWrap: { width: cellSize + 6 }, align: 'center',
        }).setOrigin(0.5, 0);

        if (item.unlocked && item.key) {
            bg.setInteractive({ useHandCursor: true });
            bg.on('pointerup', () => {
                if (kind === 'outfit') Storage.equipLook(item.id);
                else                   Storage.toggleDecor(item.id);
                this.scene.restart();
            });
        }
    }
}
