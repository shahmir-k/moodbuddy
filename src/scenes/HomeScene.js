// Main hub: buddy in their room, action buttons, streak display.

class HomeScene extends Phaser.Scene {
    constructor() { super('Home'); }

    init(data) {
        // When returning from a mood log, the calling scene passes the latest mood
        // so the buddy can react.
        this.justLoggedMood = data?.justLoggedMood ?? null;
        this.insight = data?.insight ?? null;
    }

    create() {
        const state = Storage.load();
        if (!state.buddy) {
            this.scene.start('CharacterCreator');
            return;
        }

        const lastMood = Storage.lastMood();
        const newRoomKey = roomKeyForMood(lastMood);
        const prevRoomKey = this.registry.get('lastRoomKey');

        // Smooth crossfade if the room changed since last visit.
        if (prevRoomKey && prevRoomKey !== newRoomKey && this.textures.exists(prevRoomKey)) {
            this.add.image(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, prevRoomKey)
                .setDisplaySize(CANVAS_WIDTH, CANVAS_HEIGHT);
            const newRoom = this.add.image(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, newRoomKey)
                .setDisplaySize(CANVAS_WIDTH, CANVAS_HEIGHT)
                .setAlpha(0);
            this.tweens.add({ targets: newRoom, alpha: 1, duration: 700, ease: 'Sine.easeInOut' });
        } else {
            this.add.image(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, newRoomKey)
                .setDisplaySize(CANVAS_WIDTH, CANVAS_HEIGHT);
        }
        this.registry.set('lastRoomKey', newRoomKey);

        // Weather particles for the current mood (above room, below decor + buddy).
        const weather = createWeatherParticles(this, lastMood);
        if (weather) weather.setDepth(1);

        // Ambient audio matching the mood (no-op if user disabled audio).
        Audio.setMood(lastMood);

        // Equipped decor items overlay the room (above background, below buddy).
        for (const decorId of state.equippedDecor || []) {
            const rule = DECOR_RULES.find(r => r.id === decorId);
            if (!rule || !this.textures.exists(decorId)) continue;
            const sprite = this.add.sprite(rule.place.x, rule.place.y, decorId);
            sprite.setScale(rule.place.height / sprite.height);
            sprite.setOrigin(...rule.place.origin);
        }

        // Buddy on the rug. Idle animation reflects the most recent mood.
        // Tappable: clicking the buddy plays a hop and shows the current mood
        // reaction bubble — direct connection without going through MoodLog.
        this.buddy = new Buddy(this, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 80, state.buddy.lookId, {
            height: 340,
            mood: lastMood,
            tappable: true,
            onTap: (b) => b.react(lastMood ?? 'happy'),
        });
        this.buddy.setDepth(3);
        if (this.justLoggedMood) {
            this.time.delayedCall(300, () => this.buddy.react(this.justLoggedMood));
        }

        // Stats row (top-left)
        const stats = Storage.stats();
        const streakLabel = stats.currentStreak > 0
            ? `🔥 ${stats.currentStreak}-day streak`
            : 'No streak yet';
        const streakText = this.add.text(20, 18, streakLabel, {
            fontFamily: 'Arial', fontSize: '20px', fontStyle: 'bold', color: '#333',
        }).setStroke('#fff', 4);
        const totalText = this.add.text(20, 46, `${stats.totalLogs} mood${stats.totalLogs === 1 ? '' : 's'} logged`, {
            fontFamily: 'Arial', fontSize: '14px', color: '#555',
        }).setStroke('#fff', 3);

        // Today indicator
        let loggedTodayText = null;
        if (stats.loggedToday) {
            loggedTodayText = this.add.text(CANVAS_WIDTH - 20, 18, '✓ Logged today', {
                fontFamily: 'Arial', fontSize: '16px', color: '#2c7a2c',
            }).setOrigin(1, 0).setStroke('#fff', 4);
        }

        // Action buttons (right side, vertical stack)
        const bx = CANVAS_WIDTH - 130;
        const by0 = 130;
        const dy = 70;
        const btns = [];
        btns.push(makeButton(this, bx, by0,         'Log Mood', { width: 220, fill: 0xff7eb6, fillHover: 0xff9bc7, onClick: () => this.scene.start('MoodLog') }));
        btns.push(makeButton(this, bx, by0 + dy,    'History',  { width: 220, fill: 0x4a90e2, fillHover: 0x6aa6ec, onClick: () => this.scene.start('Stats') }));
        btns.push(makeButton(this, bx, by0 + dy*2,  'Wardrobe', { width: 220, fill: 0x9b6dff, fillHover: 0xb290ff, onClick: () => this.scene.start('Wardrobe') }));
        btns.push(makeButton(this, bx, by0 + dy*3,  'Settings', { width: 220, fill: 0x666666, fillHover: 0x888888,
            onClick: () => this.scene.start('Settings'),
        }));

        // Insight toast (if passed in from a fresh log).
        if (this.insight) {
            this.time.delayedCall(450, () => this.showInsightToast(this.insight));
        }

        // Angry mood: brief camera shake on entry — Phaser's built-in
        // camera effect, scoped to the main camera so room/buddy/UI all jolt.
        if (lastMood === 'angry') {
            this.cameras.main.shake(280, 0.005);
        }

        // Anxious mood: give the UI a subtle nervous tremor.
        if (lastMood === 'anxious') {
            const jitterTargets = [...btns, streakText, totalText];
            if (loggedTodayText) jitterTargets.push(loggedTodayText);
            for (const t of jitterTargets) {
                const baseX = t.x;
                this.tweens.add({
                    targets: t,
                    x: baseX + 1.6,
                    duration: 90,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut',
                });
            }
        }
    }

    showInsightToast(insight) {
        const card = this.add.container(CANVAS_WIDTH / 2, -120);
        const w = 460, h = 100;
        const bg = this.add.graphics();
        bg.fillStyle(0xffffff, 0.97);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
        bg.lineStyle(3, 0x4a90e2, 1);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);

        const emoji = this.add.text(-w / 2 + 36, 0, insight.emoji, {
            fontSize: '36px', fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Arial',
        }).setOrigin(0.5);
        const title = this.add.text(-w / 2 + 78, -16, insight.title, {
            fontFamily: 'Arial', fontSize: '18px', fontStyle: 'bold', color: '#222',
        });
        const body = this.add.text(-w / 2 + 78, 8, insight.body, {
            fontFamily: 'Arial', fontSize: '13px', color: '#555',
            wordWrap: { width: w - 100 },
        });
        card.add([bg, emoji, title, body]);
        card.setDepth(20);

        // Slide-down, hold, slide-up as one TweenChain.
        this.tweens.chain({
            targets: card,
            tweens: [
                { y: 80, duration: 400, ease: 'Back.easeOut' },
                { duration: 4500 },                                          // hold
                { y: -120, alpha: 0, duration: 400, ease: 'Sine.easeIn' },
            ],
            onComplete: () => card.destroy(),
        });
    }
}
