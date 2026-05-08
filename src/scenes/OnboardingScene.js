// First-run tutorial: 3 cards explaining the loop. Marks state.onboarded
// so it doesn't show again. Skippable.

const ONBOARDING_CARDS = [
    {
        emoji: '🌤️',
        title: 'Log a mood every day',
        body: 'A quick check-in keeps the streak alive. The room and your buddy will react to how you feel.',
    },
    {
        emoji: '🎁',
        title: 'Earn outfits and atmosphere',
        body: 'Logging unlocks new looks for your buddy. Honest moods (even hard ones) unlock the coziest items.',
    },
    {
        emoji: '👕',
        title: 'Wardrobe — restyle anytime',
        body: 'Switch between any unlocked look from the Wardrobe. Your buddy, your style.',
    },
];

class OnboardingScene extends Phaser.Scene {
    constructor() { super('Onboarding'); }

    create() {
        // Frosted backdrop over the room.
        this.add.image(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, ROOMS.default.key)
            .setDisplaySize(CANVAS_WIDTH, CANVAS_HEIGHT)
            .setAlpha(0.35);
        this.add.rectangle(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 0xfaf3e7, 0.55).setOrigin(0);

        this.cardIndex = 0;
        this.cardElements = [];
        this.renderCard();

        // Dot indicator
        this.dots = [];
        const dotCount = ONBOARDING_CARDS.length;
        const dotSpacing = 18;
        const startX = CANVAS_WIDTH / 2 - ((dotCount - 1) * dotSpacing) / 2;
        for (let i = 0; i < dotCount; i++) {
            const dot = this.add.circle(startX + i * dotSpacing, CANVAS_HEIGHT - 110, 6, 0xcccccc)
                .setStrokeStyle(2, 0x333333);
            this.dots.push(dot);
        }
        this.updateDots();

        // Skip on the left, Next/Done on the right.
        makeButton(this, CANVAS_WIDTH / 2 - 130, CANVAS_HEIGHT - 50, 'Skip', {
            width: 180, fill: 0x999999, fillHover: 0xbbbbbb,
            onClick: () => this.finish(),
        });
        this.nextBtn = makeButton(this, CANVAS_WIDTH / 2 + 130, CANVAS_HEIGHT - 50, 'Next →', {
            width: 180, fill: 0x4caf50, fillHover: 0x6dc36e,
            onClick: () => this.advance(),
        });
        this.updateNextLabel();
    }

    renderCard() {
        // Tear down previous card's elements.
        for (const el of this.cardElements) el.destroy();
        this.cardElements = [];

        const card = ONBOARDING_CARDS[this.cardIndex];

        // Card panel
        const panel = this.add.graphics();
        panel.fillStyle(0xffffff, 0.96);
        panel.lineStyle(3, 0x222222, 1);
        panel.fillRoundedRect(CANVAS_WIDTH / 2 - 280, 110, 560, 340, 16);
        panel.strokeRoundedRect(CANVAS_WIDTH / 2 - 280, 110, 560, 340, 16);
        this.cardElements.push(panel);

        const emoji = this.add.text(CANVAS_WIDTH / 2, 200, card.emoji, {
            fontSize: '88px', fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Arial',
        }).setOrigin(0.5);
        this.cardElements.push(emoji);

        const title = this.add.text(CANVAS_WIDTH / 2, 290, card.title, {
            fontFamily: 'Arial', fontSize: '24px', fontStyle: 'bold', color: '#333',
        }).setOrigin(0.5);
        this.cardElements.push(title);

        const body = this.add.text(CANVAS_WIDTH / 2, 340, card.body, {
            fontFamily: 'Arial', fontSize: '16px', color: '#555',
            wordWrap: { width: 480 }, align: 'center',
        }).setOrigin(0.5, 0);
        this.cardElements.push(body);

        // Animate in
        for (const el of this.cardElements) el.setAlpha(0);
        this.tweens.add({
            targets: this.cardElements, alpha: 1, duration: 240, ease: 'Sine.easeOut',
        });
    }

    updateDots() {
        this.dots.forEach((dot, i) => {
            dot.setFillStyle(i === this.cardIndex ? 0x4a90e2 : 0xcccccc);
        });
    }

    updateNextLabel() {
        const isLast = this.cardIndex === ONBOARDING_CARDS.length - 1;
        const labelText = this.nextBtn.list.find(c => c.type === 'Text');
        if (labelText) labelText.setText(isLast ? 'Get started' : 'Next →');
    }

    advance() {
        if (this.cardIndex < ONBOARDING_CARDS.length - 1) {
            this.cardIndex++;
            this.renderCard();
            this.updateDots();
            this.updateNextLabel();
        } else {
            this.finish();
        }
    }

    finish() {
        Storage.setOnboarded();
        this.scene.start('Home');
    }
}
