// Boot: minimal init, then PreloadScene runs the full asset load.

class BootScene extends Phaser.Scene {
    constructor() { super('Boot'); }
    create() {
        Storage.init();
        this.scene.start('Preload');
    }
}
