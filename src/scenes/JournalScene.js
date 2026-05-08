// Optional text entry tied to the mood we just logged.
// The textarea is added as a Phaser DOMElement (this.add.dom) so it's a
// first-class scene object — automatically destroyed on scene shutdown,
// respects scale / depth, no manual DOM bookkeeping.

class JournalScene extends Phaser.Scene {
    constructor() { super('Journal'); }

    init(data) {
        this.moodEntryId = data.moodEntryId;
        this.mood = data.mood;
    }

    create() {
        const moodDef = MOODS_BY_ID[this.mood];
        const tinted = this.blendWithBeige(moodDef.color, 0.18);
        this.add.rectangle(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, tinted).setOrigin(0);

        // Floating mood emoji
        const emojiText = this.add.text(CANVAS_WIDTH / 2, 60, moodDef.emoji, {
            fontSize: '52px', fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Arial',
        }).setOrigin(0.5).setAlpha(0);
        this.tweens.add({ targets: emojiText, alpha: 1, duration: 300 });
        this.tweens.add({
            targets: emojiText, y: 54, duration: 1400,
            yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
        });

        this.add.text(CANVAS_WIDTH / 2, 110, 'Want to write about it?', {
            fontFamily: 'Arial', fontSize: '22px', fontStyle: 'bold', color: '#333',
        }).setOrigin(0.5);
        this.add.text(CANVAS_WIDTH / 2, 138, 'Optional. A few words is fine.', {
            fontFamily: 'Arial', fontSize: '13px', color: '#666',
        }).setOrigin(0.5);

        // Textarea as a Phaser DOM element. The element's lifecycle is bound
        // to the scene — no manual cleanup needed.
        const ta = document.createElement('textarea');
        ta.placeholder = "What's on your mind?";
        ta.maxLength = 1000;
        Object.assign(ta.style, {
            width: '560px', height: '240px', padding: '14px',
            fontSize: '16px', fontFamily: 'Arial, sans-serif',
            border: `3px solid ${moodDef.color}`, borderRadius: '12px',
            background: '#fff', resize: 'none', boxSizing: 'border-box',
            opacity: '0', transition: 'opacity 300ms ease',
        });
        this.textareaDom = this.add.dom(CANVAS_WIDTH / 2, 180, ta).setOrigin(0.5, 0);
        // Fade in once the element is committed.
        this.time.delayedCall(20, () => { ta.style.opacity = '1'; });
        this.time.delayedCall(320, () => { ta.focus(); });
        this.textareaEl = ta;

        this.skipBtn = makeButton(this, CANVAS_WIDTH / 2 - 130, CANVAS_HEIGHT - 60, 'Skip', {
            width: 180, fill: 0x999999, fillHover: 0xbbbbbb,
            onClick: () => this.finish(false),
        });
        this.saveBtn = makeButton(this, CANVAS_WIDTH / 2 + 130, CANVAS_HEIGHT - 60, 'Save', {
            width: 180, fill: 0x4caf50, fillHover: 0x6dc36e,
            onClick: () => this.finish(true),
        });
    }

    blendWithBeige(hex, t) {
        const c = Phaser.Display.Color.HexStringToColor(hex);
        const beige = Phaser.Display.Color.IntegerToColor(0xfaf3e7);
        const out = Phaser.Display.Color.Interpolate.ColorWithColor(beige, c, 100, Math.round(t * 100));
        return Phaser.Display.Color.GetColor(out.r, out.g, out.b);
    }

    showSavedToast(onComplete) {
        const toast = this.add.container(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        const bg = this.add.graphics();
        bg.fillStyle(0x4caf50, 1);
        bg.fillRoundedRect(-110, -28, 220, 56, 14);
        bg.lineStyle(3, 0xffffff, 1);
        bg.strokeRoundedRect(-110, -28, 220, 56, 14);
        const txt = this.add.text(0, 0, 'Saved ✓', {
            fontFamily: 'Arial', fontSize: '24px', fontStyle: 'bold', color: '#fff',
        }).setOrigin(0.5);
        toast.add([bg, txt]);
        toast.setScale(0.6).setAlpha(0);

        // Sequenced animation as a single TweenChain — idiomatic Phaser.
        this.tweens.chain({
            targets: toast,
            tweens: [
                { scale: 1, alpha: 1, duration: 200, ease: 'Back.easeOut' },
                { duration: 420 },                 // hold
                { alpha: 0, duration: 200, ease: 'Sine.easeIn' },
            ],
            onComplete,
        });
    }

    finish(save) {
        this.skipBtn.disableInteractive();
        this.saveBtn.disableInteractive();

        const after = () => {
            const fresh = evaluateUnlocks();
            const insight = pickInsight(this.mood);
            if (fresh.length) {
                this.scene.start('Unlock', { unlocks: fresh, justLoggedMood: this.mood, insight });
            } else {
                this.scene.start('Home', { justLoggedMood: this.mood, insight });
            }
        };

        if (save) {
            const text = this.textareaEl.value.trim();
            if (text) {
                Storage.addJournalEntry(this.moodEntryId, text);
                this.showSavedToast(after);
                return;
            }
        }
        after();
    }
}
