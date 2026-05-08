// Settings: audio toggle, data export, restyle character, full reset.

class SettingsScene extends Phaser.Scene {
    constructor() { super('Settings'); }

    create() {
        this.add.rectangle(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 0xfaf3e7).setOrigin(0);
        this.add.text(CANVAS_WIDTH / 2, 40, 'Settings', {
            fontFamily: 'Arial', fontSize: '32px', fontStyle: 'bold', color: '#333',
        }).setOrigin(0.5);

        const cx = CANVAS_WIDTH / 2;
        let y = 130;
        const dy = 90;

        // --- Audio toggle ---
        this.add.text(cx - 220, y, 'Ambient sound', {
            fontFamily: 'Arial', fontSize: '18px', fontStyle: 'bold', color: '#333',
        }).setOrigin(0, 0.5);
        this.add.text(cx - 220, y + 22, 'Mood-matched rain, birds, or evening pad.', {
            fontFamily: 'Arial', fontSize: '12px', color: '#666',
        }).setOrigin(0, 0.5);
        this.audioBtn = makeButton(this, cx + 160, y, this.audioLabel(), {
            width: 130, height: 44,
            fill: Audio.isEnabled() ? 0x4caf50 : 0x999999,
            fillHover: Audio.isEnabled() ? 0x6dc36e : 0xbbbbbb,
            onClick: () => this.toggleAudio(),
        });

        y += dy;
        // --- Restyle character ---
        this.add.text(cx - 220, y, 'Restyle your buddy', {
            fontFamily: 'Arial', fontSize: '18px', fontStyle: 'bold', color: '#333',
        }).setOrigin(0, 0.5);
        this.add.text(cx - 220, y + 22, 'Pick a different starting look.', {
            fontFamily: 'Arial', fontSize: '12px', color: '#666',
        }).setOrigin(0, 0.5);
        makeButton(this, cx + 160, y, 'Open creator', {
            width: 160, height: 44, fill: 0x4a90e2, fillHover: 0x6aa6ec,
            onClick: () => this.scene.start('CharacterCreator'),
        });

        y += dy;
        // --- Export data ---
        this.add.text(cx - 220, y, 'Export your data', {
            fontFamily: 'Arial', fontSize: '18px', fontStyle: 'bold', color: '#333',
        }).setOrigin(0, 0.5);
        this.add.text(cx - 220, y + 22, 'Download every entry and unlock as JSON.', {
            fontFamily: 'Arial', fontSize: '12px', color: '#666',
        }).setOrigin(0, 0.5);
        makeButton(this, cx + 160, y, 'Download', {
            width: 160, height: 44, fill: 0x9b6dff, fillHover: 0xb290ff,
            onClick: () => this.exportData(),
        });

        y += dy;
        // --- Reset everything ---
        this.add.text(cx - 220, y, 'Reset everything', {
            fontFamily: 'Arial', fontSize: '18px', fontStyle: 'bold', color: '#cc4444',
        }).setOrigin(0, 0.5);
        this.add.text(cx - 220, y + 22, 'Wipe all moods, journal, unlocks. Cannot undo.', {
            fontFamily: 'Arial', fontSize: '12px', color: '#666',
        }).setOrigin(0, 0.5);
        makeButton(this, cx + 160, y, 'Reset', {
            width: 160, height: 44, fill: 0xcc4444, fillHover: 0xe06060,
            onClick: () => this.resetEverything(),
        });

        // Back button
        makeButton(this, cx, CANVAS_HEIGHT - 40, '← Back', {
            width: 180, height: 44, fill: 0x999999, fillHover: 0xbbbbbb,
            onClick: () => this.scene.start('Home'),
        });
    }

    audioLabel() {
        return Audio.isEnabled() ? 'On' : 'Off';
    }

    toggleAudio() {
        Audio.setEnabled(!Audio.isEnabled());
        if (Audio.isEnabled()) Audio.setMood(Storage.lastMood());
        // Re-render button (simplest: restart scene).
        this.scene.restart();
    }

    exportData() {
        const blob = new Blob([JSON.stringify(Storage.load(), null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const ts = new Date().toISOString().slice(0, 10);
        a.download = `moodbuddy-${ts}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    resetEverything() {
        if (!confirm('Wipe all moodbuddy data? This cannot be undone.')) return;
        Audio.stop();
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
    }
}
