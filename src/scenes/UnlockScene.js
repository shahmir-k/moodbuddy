// Celebrates newly-unlocked items, then returns to Home.

class UnlockScene extends Phaser.Scene {
    constructor() { super('Unlock'); }

    init(data) {
        this.unlocks = data.unlocks ?? [];
        this.justLoggedMood = data.justLoggedMood ?? null;
        this.insight = data.insight ?? null;
    }

    create() {
        this.add.rectangle(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 0x000000, 0.7).setOrigin(0);
        this.add.text(CANVAS_WIDTH / 2, 80, '🎉 You unlocked something!', {
            fontFamily: 'Arial', fontSize: '32px', fontStyle: 'bold', color: '#fff',
        }).setOrigin(0.5);

        this.unlocks.forEach((rule, i) => {
            const y = 180 + i * 130;
            const cardBg = this.add.rectangle(CANVAS_WIDTH / 2, y, 460, 110, 0xffffff)
                .setStrokeStyle(3, 0xfff2ad);

            const hasArt = this.textures.exists(rule.id);
            if (hasArt) {
                const thumb = this.add.sprite(CANVAS_WIDTH / 2 - 180, y, rule.id);
                thumb.setScale(80 / thumb.height);
            } else {
                this.add.text(CANVAS_WIDTH / 2 - 180, y, '🎁', { fontSize: '48px' }).setOrigin(0.5);
            }
            this.add.text(CANVAS_WIDTH / 2 - 110, y - 14, rule.name, {
                fontFamily: 'Arial', fontSize: '20px', fontStyle: 'bold', color: '#333',
            });
            this.add.text(CANVAS_WIDTH / 2 - 110, y + 14, rule.hint, {
                fontFamily: 'Arial', fontSize: '13px', color: '#666',
            });
        });

        makeButton(this, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 60, 'Cool!', {
            width: 200, fill: 0x4caf50, fillHover: 0x6dc36e,
            onClick: () => this.scene.start('Home', {
                justLoggedMood: this.justLoggedMood,
                insight: this.insight,
            }),
        });
    }
}
