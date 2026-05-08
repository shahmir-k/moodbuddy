# Assets Folder

This folder is where you should place all your game assets (images, sounds, fonts, etc.).

## What Goes Here?

### Images
- **Sprites**: Character images, enemy images, item images
- **Backgrounds**: Background images for your game scenes
- **UI Elements**: Buttons, icons, health bars, etc.
- **Tilesets**: Image files used for creating tile-based maps

Example file structure:
```
assets/
  images/
    player.png
    enemy.png
    background.png
  audio/
    jump.mp3
    music.mp3
  fonts/
    game-font.ttf
```

## How to Use Assets in Your Game

### Loading Images

In the `preload()` function, load your images:

```javascript
function preload() {
    // Load a single image
    this.load.image('player', 'assets/images/player.png');

    // Load a sprite sheet (for animations)
    this.load.spritesheet('character', 'assets/images/character.png', {
        frameWidth: 32,
        frameHeight: 32
    });
}
```

### Using Images

In the `create()` function, add the loaded images to your game:

```javascript
function create() {
    // Add an image at position (400, 300)
    this.add.image(400, 300, 'player');

    // Add a sprite that can be moved and animated
    this.player = this.add.sprite(400, 300, 'player');
}
```

## Finding Free Game Assets

Here are some great websites for free game assets:

- **OpenGameArt.org** - Wide variety of 2D and 3D assets
- **Kenney.nl** - High-quality free game assets
- **itch.io** - Many free and paid asset packs
- **Freesound.org** - Free sound effects and music

## Asset Guidelines

1. **File Formats**:
   - Images: PNG (for transparency), JPG (for photos)
   - Audio: MP3, OGG, WAV
   - Fonts: TTF, OTF

2. **File Naming**:
   - Use lowercase letters
   - Use hyphens or underscores instead of spaces
   - Be descriptive: `player-walk.png` instead of `img1.png`

3. **File Sizes**:
   - Keep images reasonably sized (max 2048x2048 for most games)
   - Compress images to reduce load times
   - Keep audio files under 5MB when possible

4. **Organization**:
   - Group similar assets in subfolders
   - Use consistent naming conventions
   - Keep a list of asset credits if using free assets

## Current Template Note

This template currently doesn't use any external assets - the circle is drawn using Phaser's Graphics API. This folder is here for when you're ready to add images, sounds, and other assets to make your game more interesting!

## Next Steps

Try adding your first image:
1. Find or create a small PNG image (e.g., a spaceship, a character)
2. Save it in the `assets` folder (or create an `assets/images` subfolder)
3. Load it in the `preload()` function
4. Replace the circle with your image in the `create()` function

Happy game developing!
