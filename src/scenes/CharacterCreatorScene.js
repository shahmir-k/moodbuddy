// First-run flow: pick a starter look, then go to Home.
// Reachable later via Wardrobe (which is the same picker plus locked items).

class CharacterCreatorScene extends Phaser.Scene {
    constructor() { super('CharacterCreator'); }

    create() {
        this.add.image(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, ROOMS.default.key)
            .setDisplaySize(CANVAS_WIDTH, CANVAS_HEIGHT)
            .setAlpha(0.5);
        this.add.rectangle(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 0xfaf3e7, 0.4).setOrigin(0);

        this.add.text(CANVAS_WIDTH / 2, 40, 'Meet your moodbuddy', {
            fontFamily: 'Arial', fontSize: '32px', fontStyle: 'bold', color: '#333',
        }).setOrigin(0.5).setStroke('#fff', 6);

        this.add.text(CANVAS_WIDTH / 2, 78, 'Pick a starting look — you can change it anytime', {
            fontFamily: 'Arial', fontSize: '14px', color: '#555',
        }).setOrigin(0.5).setStroke('#fff', 4);

        // Buddy preview (compact so it fits above the picker row)
        const previewY = 380;
        this.buddy = new Buddy(this, CANVAS_WIDTH / 2, previewY, STARTER_LOOK_IDS[0], { height: 260 });

        // Display name shown below the buddy
        this.nameText = this.add.text(CANVAS_WIDTH / 2, previewY + 14, '', {
            fontFamily: 'Arial', fontSize: '18px', fontStyle: 'bold', color: '#333',
        }).setOrigin(0.5).setStroke('#fff', 4);

        // Thumbnail picker row
        const cellW = 90, cellH = 90, gap = 14;
        const total = STARTER_LOOK_IDS.length;
        const rowW = total * cellW + (total - 1) * gap;
        const startX = (CANVAS_WIDTH - rowW) / 2 + cellW / 2;
        const rowY = 470;
        this.cells = {};
        STARTER_LOOK_IDS.forEach((id, i) => {
            const x = startX + i * (cellW + gap);
            this.cells[id] = this.makeThumbCell(id, x, rowY);
        });

        // Confirm button
        makeButton(this, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 40, 'Confirm →', {
            width: 220, height: 50, fill: 0x4caf50, fillHover: 0x6dc36e,
            onClick: () => this.confirm(),
        });

        this.selectLook(STARTER_LOOK_IDS[0]);
    }

    makeThumbCell(id, x, y) {
        const cellW = 90, cellH = 90;
        const bg = this.add.rectangle(x, y, cellW, cellH, 0xffffff)
            .setStrokeStyle(2, 0x222222)
            .setInteractive({ useHandCursor: true });
        const sprite = this.add.sprite(x, y - 6, getLookTextureKey(id));
        sprite.setScale(72 / sprite.height);
        bg.on('pointerover', () => { if (this.selectedId !== id) bg.setFillStyle(0xeef4ff); });
        bg.on('pointerout',  () => { if (this.selectedId !== id) bg.setFillStyle(0xffffff); });
        bg.on('pointerup',   () => this.selectLook(id));
        return { bg, sprite };
    }

    selectLook(id) {
        this.selectedId = id;
        this.buddy.setLook(id);
        this.nameText.setText(getLookName(id));
        for (const [cid, cell] of Object.entries(this.cells)) {
            const isSel = cid === id;
            cell.bg.setFillStyle(isSel ? 0xfff2ad : 0xffffff);
            cell.bg.setStrokeStyle(isSel ? 4 : 2, isSel ? 0xff9b00 : 0x222222);
        }
    }

    confirm() {
        Storage.setBuddy(this.selectedId ?? STARTER_LOOK_IDS[0]);
        const next = Storage.load().onboarded ? 'Home' : 'Onboarding';
        this.scene.start(next);
    }
}
