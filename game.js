// moodbuddy — main game config and boot.
// All scene classes, utilities, and data are loaded as plain script tags
// (see index.html), so they're available as globals here.

const config = {
    type: Phaser.AUTO,
    backgroundColor: '#faf3e7',
    // Scale Manager: lets the canvas resize while preserving aspect ratio.
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_HORIZONTALLY,
        parent: 'game-container',
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
    },
    // Enable Phaser DOM Element support so we can use this.add.dom() for
    // the journal textarea instead of manually appending HTML.
    dom: { createContainer: true },
    scene: [
        BootScene,
        PreloadScene,
        CharacterCreatorScene,
        HomeScene,
        MoodLogScene,
        JournalScene,
        WardrobeScene,
        UnlockScene,
        StatsScene,
        OnboardingScene,
        SettingsScene,
    ],
};

const game = new Phaser.Game(config);
