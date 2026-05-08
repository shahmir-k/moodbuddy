// Pick a mood + intensity, then transition to Journal.

class MoodLogScene extends Phaser.Scene {
    constructor() { super('MoodLog'); }

    create() {
        this.selectedMood = null;
        this.intensity = 3;

        // Background tints subtly to the picked mood color (default beige).
        this.bg = this.add.rectangle(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 0xfaf3e7).setOrigin(0);

        this.add.text(CANVAS_WIDTH / 2, 40, 'How are you feeling right now?', {
            fontFamily: 'Arial', fontSize: '28px', fontStyle: 'bold', color: '#333',
        }).setOrigin(0.5);

        // Mood grid: 7 emojis in a row.
        const startX = 70;
        const dx = (CANVAS_WIDTH - 140) / (MOODS.length - 1);
        const moodY = 160;
        this.moodButtons = [];
        MOODS.forEach((mood, i) => {
            const x = startX + i * dx;
            const container = this.add.container(x, moodY);
            const bg = this.add.circle(0, 0, 38, 0xffffff).setStrokeStyle(3, 0x222222);
            const emoji = this.add.text(0, -4, mood.emoji, {
                fontSize: '40px', fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Arial',
            }).setOrigin(0.5);
            const label = this.add.text(0, 50, mood.label, {
                fontFamily: 'Arial', fontSize: '13px', color: '#444',
            }).setOrigin(0.5);
            container.add([bg, emoji, label]);
            container.setSize(76, 76);
            container.setInteractive({ useHandCursor: true });
            container.on('pointerover', () => { if (this.selectedMood !== mood.id) bg.setFillStyle(0xeef4ff); });
            container.on('pointerout',  () => { if (this.selectedMood !== mood.id) bg.setFillStyle(0xffffff); });
            container.on('pointerup',   () => this.selectMood(mood.id));
            this.moodButtons.push({ id: mood.id, container, bg });
        });

        // Intensity slider (1–5 dots).
        this.add.text(CANVAS_WIDTH / 2, 290, 'How strong is it?', {
            fontFamily: 'Arial', fontSize: '20px', color: '#444',
        }).setOrigin(0.5);
        this.intensityDots = [];
        const ix0 = CANVAS_WIDTH / 2 - 120;
        for (let i = 1; i <= 5; i++) {
            const dot = this.add.circle(ix0 + (i - 1) * 60, 340, 22, 0xdddddd)
                .setStrokeStyle(3, 0x222222)
                .setInteractive({ useHandCursor: true });
            dot.on('pointerup', () => this.setIntensity(i));
            this.add.text(ix0 + (i - 1) * 60, 340, String(i), {
                fontFamily: 'Arial', fontSize: '18px', fontStyle: 'bold', color: '#333',
            }).setOrigin(0.5);
            this.intensityDots.push(dot);
        }
        this.setIntensity(3);

        // Buttons.
        makeButton(this, CANVAS_WIDTH / 2 - 130, CANVAS_HEIGHT - 70, '← Back', {
            width: 180, fill: 0x999999, fillHover: 0xbbbbbb,
            onClick: () => this.scene.start('Home'),
        });
        this.nextBtn = makeButton(this, CANVAS_WIDTH / 2 + 130, CANVAS_HEIGHT - 70, 'Next →', {
            width: 180, fill: 0x4caf50, fillHover: 0x6dc36e,
            onClick: () => this.next(),
        });
        this.nextBtn.setAlpha(0.5);
    }

    selectMood(id) {
        this.selectedMood = id;
        const moodDef = MOODS_BY_ID[id];

        for (const btn of this.moodButtons) {
            const isSel = btn.id === id;
            btn.bg.setFillStyle(isSel ? 0xfff2ad : 0xffffff);
            // Selected mood pops with bounce; others reset to base scale.
            this.tweens.killTweensOf(btn.container);
            this.tweens.add({
                targets: btn.container,
                scale: isSel ? 1.18 : 1,
                duration: 220,
                ease: isSel ? 'Back.easeOut' : 'Sine.easeOut',
            });
        }

        // Subtle background tint toward the mood color.
        if (moodDef) {
            const target = Phaser.Display.Color.HexStringToColor(moodDef.color).color;
            this.tweens.addCounter({
                from: 0, to: 1, duration: 400,
                onUpdate: (tw) => {
                    const v = tw.getValue();
                    const blended = Phaser.Display.Color.Interpolate.ColorWithColor(
                        Phaser.Display.Color.IntegerToColor(0xfaf3e7),
                        Phaser.Display.Color.IntegerToColor(target),
                        100, Math.round(v * 30),
                    );
                    this.bg.setFillStyle(Phaser.Display.Color.GetColor(blended.r, blended.g, blended.b));
                },
            });
        }

        this.nextBtn.setAlpha(1);
    }

    setIntensity(n) {
        this.intensity = n;
        this.intensityDots.forEach((dot, i) => {
            const filled = i < n;
            dot.setFillStyle(filled ? 0xff7eb6 : 0xdddddd);
            this.tweens.killTweensOf(dot);
            if (filled) {
                this.tweens.add({
                    targets: dot, scale: 1.15, duration: 120, yoyo: true, ease: 'Sine.easeInOut',
                });
            }
        });
    }

    next() {
        if (!this.selectedMood) return;
        const { entry } = Storage.addMoodEntry(this.selectedMood, this.intensity);
        this.scene.start('Journal', { moodEntryId: entry.id, mood: this.selectedMood });
    }
}
