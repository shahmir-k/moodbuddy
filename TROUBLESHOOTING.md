# Flappy Bird Game - Troubleshooting Guide

This document covers all the issues encountered during development and their solutions. Use this as a reference when facing similar problems.

---

## Table of Contents
1. [Pipe Overlap Issue](#1-pipe-overlap-issue)
2. [Pipe Positioning - No Gap](#2-pipe-positioning---no-gap)
3. [Pipe Drifting/Jumping Issue](#3-pipe-driftingjumping-issue)
4. [Z-Index Rendering Problems](#4-z-index-rendering-problems)
5. [Text Readability Issues](#5-text-readability-issues)
6. [Misleading Variable Names](#6-misleading-variable-names)
7. [Incorrect Collision Detection](#7-incorrect-collision-detection)

---

## 1. Pipe Overlap Issue

### Problem
The top pipe was overlapping the bottom pipe despite using `setFlipY()` to flip it. There was no visible gap for the player to pass through.

### Root Cause
Using `setFlipY()` only mirrors the texture visually but doesn't properly position the pipe. The origin point and positioning logic didn't account for the flip.

### Solution
Instead of flipping, **rotate the top pipe 180 degrees**:

```javascript
// Bottom pipe
const bottomPipe = this.add.image(0, gapCenterY + (PIPE_GAP_SIZE / 2), 'pipe');
bottomPipe.setScale(PIPE_SCALE);
bottomPipe.setOrigin(0.5, 0);  // Top-center origin
bottomPipe.setRotation(0);

// Top pipe (rotated 180 degrees)
const topPipe = this.add.image(0, gapCenterY - (PIPE_GAP_SIZE / 2), 'pipe');
topPipe.setScale(PIPE_SCALE);
topPipe.setOrigin(0.5, 0);     // Top-center origin
topPipe.setRotation(Math.PI);  // 180 degrees in radians
```

### Key Takeaways
- Use `setRotation(Math.PI)` for 180° rotation (radians prevent drift issues)
- Set both pipes to origin `(0.5, 0)` for consistent positioning
- Calculate Y positions relative to gap center

---

## 2. Pipe Positioning - No Gap

### Problem
Even after implementing rotation, pipes were still too close together or overlapping, making the game unplayable.

### Root Cause
Incorrect Y position calculations. The gap center position wasn't being properly distributed between top and bottom pipes.

### Solution
Position pipes relative to the **gap center**, with half the gap size in each direction:

```javascript
const gapCenterY = Phaser.Math.Between(PIPE_GAP_MIN_Y, PIPE_GAP_MAX_Y);

// Bottom pipe: gap center + half gap size
const bottomPipe = this.add.image(0, gapCenterY + (PIPE_GAP_SIZE / 2), 'pipe');

// Top pipe: gap center - half gap size
const topPipe = this.add.image(0, gapCenterY - (PIPE_GAP_SIZE / 2), 'pipe');
```

### Key Takeaways
- Always calculate positions relative to a center point
- Use `(PIPE_GAP_SIZE / 2)` to evenly distribute the gap
- Test with different `PIPE_GAP_SIZE` values to ensure consistent spacing

---

## 3. Pipe Drifting/Jumping Issue

### Problem
Bottom pipes would jump a few pixels to the right when passing near the player spawn position. Top and bottom pipes had X position differences (e.g., bottom: 136, top: 130 = 6 pixel drift).

### Root Cause
**Transform matrix drift** in Phaser when rotating individual sprites during movement. Moving two separate rotated sprites causes accumulated floating-point errors.

### Solution
Use **Phaser Containers** to group pipe pairs together:

```javascript
function spawnPipePair() {
    const gapCenterY = Phaser.Math.Between(PIPE_GAP_MIN_Y, PIPE_GAP_MAX_Y);

    // Create container to hold both pipes
    const pairContainer = this.add.container(CANVAS_WIDTH + 50, 0);
    pairContainer.setDepth(1);

    // Create pipes at relative positions (0, y) within container
    const bottomPipe = this.add.image(0, gapCenterY + (PIPE_GAP_SIZE / 2), 'pipe');
    bottomPipe.setScale(PIPE_SCALE);
    bottomPipe.setOrigin(0.5, 0);
    bottomPipe.setRotation(0);

    const topPipe = this.add.image(0, gapCenterY - (PIPE_GAP_SIZE / 2), 'pipe');
    topPipe.setScale(PIPE_SCALE);
    topPipe.setOrigin(0.5, 0);
    topPipe.setRotation(Math.PI);  // Use radians, not degrees

    // Add pipes to container
    pairContainer.add([bottomPipe, topPipe]);
    pipeGroup.add(pairContainer);
}

function updatePipes() {
    pipeGroup.getChildren().forEach(container => {
        container.x -= PIPE_SPEED;  // Move entire container

        if (container.x < -100) {
            container.destroy();
        }
    });
}
```

### Key Takeaways
- Use `Container` to group related sprites that move together
- Move the container, not individual sprites
- Use `setRotation(Math.PI)` (radians) instead of `setAngle(180)` (degrees) to minimize drift
- Containers prevent accumulated transform errors

---

## 4. Z-Index Rendering Problems

### Problem
Pipes were rendering on top of UI elements (score, game over screen, FPS counter), making text unreadable.

### Root Cause
Phaser renders objects in the order they're created by default. Pipes were created after UI elements in some cases, causing them to render on top.

### Solution
Use **explicit depth layering** with `setDepth()`:

```javascript
// Depth layer organization
// Background: 0 (default)
// Pipes: 1
// Character: 2
// UI Elements: 10
// Debug visualizations: 100

// Example usage:
pairContainer.setDepth(1);      // Pipes
character.setDepth(2);           // Character
scoreText.setDepth(10);          // Score UI
gameOverText.setDepth(10);       // Game over UI
debugCircle.setDepth(100);       // Debug overlay
```

### Key Takeaways
- Higher `setDepth()` values render on top
- Define a clear depth hierarchy for your game
- Apply depth to all visual elements for consistent rendering
- Leave gaps between layers (1, 2, 10, 100) for future additions

---

## 5. Text Readability Issues

### Problem
Text elements were hard to read against the game background, especially when pipes or the character moved behind them.

### Root Cause
No outline/stroke on text objects, causing them to blend into backgrounds.

### Solution
Add **black stroke borders** to all text elements:

```javascript
const scoreText = this.add.text(
    CANVAS_WIDTH / 2,
    60,
    '0',
    {
        fontSize: '32px',
        fill: '#ffffff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
    }
);
scoreText.setStroke('#000000', 6);  // Black border, 6px thick
```

**Stroke width guidelines:**
- Small text (16-20px): 4px stroke
- Medium text (24-32px): 4-6px stroke
- Large text (48px+): 8px stroke

### Key Takeaways
- Always add stroke to text that overlays gameplay
- Black (`#000000`) works well for white text
- Scale stroke thickness with font size
- Apply stroke after creating the text object

---

## 6. Misleading Variable Names

### Problem
The player character sprite was stored in a variable called `circle`, even though it was actually a bird sprite with animations.

### Root Cause
Legacy naming from when the code used a simple circle shape. The variable name wasn't updated when switching to sprite-based graphics.

### Solution
**Rename the variable** to accurately reflect what it represents:

```javascript
// Before
let circle;
circle = this.add.sprite(x, y, 'fly-1');

// After
let character;
character = this.add.sprite(x, y, 'fly-1');
```

Use find-and-replace to update all references throughout the code.

### Key Takeaways
- Variable names should describe what they contain
- Update names when functionality changes significantly
- Good naming makes code self-documenting
- Use IDE refactoring tools for safe renaming

---

## 7. Incorrect Collision Detection

### Problem (Attempt 1)
Used `CIRCLE_RADIUS` constant for boundary collision, but variable was called "CIRCLE" when the character is actually a sprite.

### Problem (Attempt 2)
Switched to using `character.displayWidth` and `character.displayHeight` for rectangular collision detection, but **the sprite is not a perfect rectangle** - it's an irregular bird shape with transparent areas.

### Root Cause
Misunderstanding of sprite collision shapes. Bird sprites have irregular shapes with wings and tails extending beyond the core body. Using full width/height creates unfair collisions where transparent pixels trigger hits.

### Solution
Use a **circular collision radius** that approximates the character's core body:

```javascript
// Define collision radius constant
const CHARACTER_COLLISION_RADIUS = 20;  // Smaller than sprite for fair gameplay

// Boundary collision check
if (character.x - CHARACTER_COLLISION_RADIUS <= 0 ||
    character.x + CHARACTER_COLLISION_RADIUS >= CANVAS_WIDTH ||
    character.y - CHARACTER_COLLISION_RADIUS <= 0 ||
    character.y + CHARACTER_COLLISION_RADIUS >= CANVAS_HEIGHT) {
    triggerHit();
}
```

**Debug visualization** to see the collision area:

```javascript
// Create debug circle (in create function)
debugCircle = this.add.graphics();
debugCircle.lineStyle(2, 0xff0000, 1);  // Red outline
debugCircle.strokeCircle(0, 0, CHARACTER_COLLISION_RADIUS);
debugCircle.setDepth(100);

// Update position every frame (in update function)
debugCircle.x = character.x;
debugCircle.y = character.y;
```

### Why Circular Collision?
1. **More accurate** for organic shapes (birds, players, etc.)
2. **Fairer gameplay** - only core body triggers collision, not wing tips
3. **Industry standard** - Classic Flappy Bird uses circular hitboxes
4. **Adjustable** - Easy to tune radius for difficulty

### Key Takeaways
- Don't use rectangular collision for irregular sprites
- Circular collision is more forgiving and feels natural
- Make collision radius **smaller** than visible sprite for fair gameplay
- Use debug visualization to tune collision size
- Test with players to ensure collision feels fair

---

## General Debugging Tips

### 1. Use Debug Visualizations
Always create visual representations of invisible game mechanics:
- Collision boxes/circles
- Trigger zones
- Physics bounds
- Spawn points

### 2. Console Logging
Add strategic `console.log()` statements:
```javascript
console.log('Pipe position:', container.x, container.y);
console.log('Character bounds:', character.getBounds());
```

### 3. Phaser Inspector
- Use browser DevTools to inspect Phaser game objects
- Check properties like `x`, `y`, `rotation`, `depth`
- Verify parent-child relationships in containers

### 4. Isolate Problems
When debugging complex issues:
1. Disable unrelated features temporarily
2. Test one element at a time
3. Use simple shapes to verify logic before adding sprites

### 5. Version Control
Commit working code frequently so you can revert problematic changes.

---

## Common Phaser Gotchas

### Radians vs Degrees
- `setRotation()` uses **radians** (0 to 2π)
- `setAngle()` uses **degrees** (0 to 360)
- **Prefer radians** to avoid transform drift: `Math.PI = 180°`

### Origin Points
- Default origin: `(0.5, 0.5)` (center)
- Top-left: `(0, 0)`
- Top-center: `(0.5, 0)`
- Bottom-center: `(0.5, 1)`
- **Origin affects rotation pivot point**

### Container Positioning
- Child positions are **relative to container**
- Moving container moves all children
- Depth can be set on container OR children

### Display Size vs Source Size
- `displayWidth/displayHeight`: Size after scaling
- `width/height`: Original sprite dimensions
- Use `displayWidth` for collision after `setScale()`

---

## Testing Checklist

Before considering an issue "fixed", test:
- [ ] Works at different screen positions
- [ ] Works across multiple game cycles (play → game over → restart)
- [ ] No console errors
- [ ] No visual glitches or jitter
- [ ] Feels fair/natural to play
- [ ] Consistent across different frame rates

---

## Additional Resources

- [Phaser 3 Documentation](https://photonstorm.github.io/phaser3-docs/)
- [Phaser Examples](https://phaser.io/examples)
- [Transform Matrices Explained](https://www.gamefromscratch.com/post/2015/06/18/GameDev-Math-Recipes-Rotation-and-Transforms.aspx)
- [Collision Detection Tutorial](https://spicyyoghurt.com/tutorials/html5-javascript-game-development/collision-detection-physics)

---

*Last Updated: 2025-11-04*
*Game Version: Flappy Bird Clone v1.0*
