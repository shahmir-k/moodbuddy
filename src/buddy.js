// Buddy display class. A real Phaser.GameObjects.Container so positioning,
// depth, scaling, scene-add semantics all work natively. The container holds
// a Sprite (the buddy) and optionally a thought-bubble Container.

const IDLE_BEHAVIORS = {
    happy:   { bob: 7, duration: 800,  shake: 0 },
    excited: { bob: 9, duration: 600,  shake: 0 },
    calm:    { bob: 5, duration: 1400, shake: 0 },
    tired:   { bob: 3, duration: 2200, shake: 0 },
    sad:     { bob: 3, duration: 2000, shake: 0 },
    anxious: { bob: 4, duration: 700,  shake: 1.5 },
    angry:   { bob: 0, duration: 120,  shake: 3 },
};

class Buddy extends Phaser.GameObjects.Container {
    constructor(scene, x, y, lookId, opts = {}) {
        super(scene, x, y);
        scene.add.existing(this);

        this.lookId = lookId;
        this.mood = opts.mood ?? null;

        const tex = getLookTextureKey(lookId);
        // Sprite is positioned at the container's origin; setOrigin(0.5, 1)
        // anchors at feet so container.y is the floor line.
        this.sprite = scene.add.sprite(0, 0, tex).setOrigin(0.5, 1);
        const targetHeight = opts.height ?? 360;
        this.sprite.setScale(targetHeight / this.sprite.height);
        this.add(this.sprite);

        this.idleTweens = [];
        this.bubble = null;

        if (opts.idle !== false) this.startIdle();
        if (opts.tappable) this.makeTappable(opts.onTap);
    }

    setLook(lookId) {
        this.lookId = lookId;
        this.sprite.setTexture(getLookTextureKey(lookId));
    }

    setMood(moodId) {
        this.mood = moodId;
        this.startIdle();
    }

    makeTappable(onTap) {
        this.sprite.setInteractive({ useHandCursor: true });
        this.sprite.on('pointerup', () => {
            // Hop is on the sprite (relative to the container). Idle tween
            // also targets the sprite so they coexist via Phaser's tween
            // manager — most-recent value wins per frame.
            this.scene.tweens.add({
                targets: this.sprite,
                y: -14,
                duration: 140,
                yoyo: true,
                ease: 'Quad.easeOut',
            });
            if (onTap) onTap(this);
        });
    }

    startIdle() {
        for (const t of this.idleTweens) t.stop();
        this.idleTweens = [];
        this.sprite.x = 0;
        this.sprite.y = 0;

        const behavior = IDLE_BEHAVIORS[this.mood] ?? IDLE_BEHAVIORS.calm;
        if (behavior.bob > 0) {
            this.idleTweens.push(this.scene.tweens.add({
                targets: this.sprite,
                y: -behavior.bob,
                duration: behavior.duration,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            }));
        }
        if (behavior.shake > 0) {
            this.idleTweens.push(this.scene.tweens.add({
                targets: this.sprite,
                x: behavior.shake,
                duration: behavior.duration,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            }));
        }
    }

    react(moodId) {
        const mood = MOODS_BY_ID[moodId];
        if (!mood) return;
        this.clearBubble();

        // Bubble is a child of this container, so its coords are relative.
        // Sprite is anchored at feet (y=0), so head is at -displayHeight.
        const bubble = this.scene.add.container(90, -this.sprite.displayHeight + 30);
        const bg = this.scene.add.graphics();
        bg.fillStyle(0xffffff, 1);
        bg.lineStyle(3, 0x222222, 1);
        bg.fillCircle(0, 0, 32);
        bg.strokeCircle(0, 0, 32);
        bg.fillCircle(-22, 22, 6);
        bg.strokeCircle(-22, 22, 6);
        bg.fillCircle(-32, 32, 3);
        bg.strokeCircle(-32, 32, 3);

        const emoji = this.scene.add.text(0, 0, mood.emoji, {
            fontSize: '40px',
            fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Arial',
        }).setOrigin(0.5);

        bubble.add([bg, emoji]);
        bubble.setScale(0);
        this.add(bubble);
        this.bubble = bubble;

        this.scene.tweens.add({
            targets: bubble,
            scale: 1,
            duration: 200,
            ease: 'Back.easeOut',
        });
    }

    clearBubble() {
        if (this.bubble) {
            this.bubble.destroy();
            this.bubble = null;
        }
    }

    // Container.destroy already cleans up children (sprite, bubble), so we
    // only need to stop the tweens.
    destroy(fromScene) {
        for (const t of this.idleTweens) t.stop();
        this.idleTweens = [];
        super.destroy(fromScene);
    }
}
