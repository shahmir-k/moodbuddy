# My First Phaser Game - Setup Guide

This guide will help you create your first game using Phaser, a popular HTML5 game framework.

## Prerequisites

Before you begin, make sure you have Node.js and npm installed on your computer.

- **Node.js**: Download and install from [https://nodejs.org/](https://nodejs.org/)
- After installation, verify by opening a terminal and running:
  ```bash
  node --version
  npm --version
  ```
  You should see version numbers for both commands.

## Project Setup Steps

### Step 1: Create Your Project Folder

Create a new folder for your game project. You can name it anything you like (e.g., "my-first-game").

### Step 2: Initialize npm

Open a terminal in your project folder and run:

```bash
npm init -y
```

This creates a `package.json` file that will manage your project dependencies.

### Step 3: Install Dependencies

Install Phaser and http-server by running:

```bash
npm install phaser http-server
```

This will download the required packages into a `node_modules` folder.

### Step 4: Create Your HTML File

Create a file named `index.html` in your project folder with the following content:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My First Game</title>
    <style>
        body {
            margin: 0;
            padding: 20px;
            font-family: Arial, sans-serif;
            text-align: center;
        }
    </style>
</head>
<body>
    <h1>My First Game</h1>
    <div id="game-container"></div>
    <script src="node_modules/phaser/dist/phaser.min.js"></script>
    <script src="game.js"></script>
</body>
</html>
```

### Step 5: Create Your Game JavaScript File

Create a file named `game.js` in your project folder. See the `game.js` file in this project for the complete game code.

### Step 6: Add Start Script

Open your `package.json` file and add a start script in the `scripts` section:

```json
"scripts": {
  "start": "http-server -p 8080 -o -c-1"
}
```

**Note:** The `-c-1` flag disables caching, which means your browser will always load the latest version of your code. This is helpful during development so you don't have to manually clear your cache when you make changes!

## Running Your Game

### Start the Server

In your terminal, run:

```bash
npm start
```

This will:
- Start a local web server on port 8080
- Automatically open your default browser to `http://localhost:8080`

### What You Should See

- A page titled "My First Game"
- A game canvas with a dark gray background
- On-screen instructions: "Use Arrow Keys to Move"
- A white circle in the center of the canvas
- The circle stays within the game boundaries (won't go off-screen)
- Use the arrow keys on your keyboard to move the circle around!

## Game Features

This template includes several helpful features for learning:

- **Comprehensive Comments**: The `game.js` file has detailed comments explaining every line of code
- **On-Screen Controls**: Instructions are displayed at the top of the game canvas
- **Boundary Checking**: The circle automatically stops at the edges of the canvas
- **FPS Display**: The game runs at a smooth 60 frames per second
- **Organized Code**: Constants are clearly defined at the top of the file
- **Assets Folder**: Ready for when you want to add images and sounds (see `assets/README.md`)

## Controls

- **Arrow Up**: Move circle up
- **Arrow Down**: Move circle down
- **Arrow Left**: Move circle left
- **Arrow Right**: Move circle right

## Troubleshooting

### npm install fails
- Make sure Node.js and npm are properly installed
- Try running the command with administrator/sudo privileges
- Check your internet connection

### Port 8080 is already in use
- Stop any other servers running on port 8080
- Or change the port in package.json: `"start": "http-server -p 8081 -o"`

### Browser doesn't open automatically
- Manually open your browser and navigate to `http://localhost:8080`

### Circle doesn't move
- Make sure you're clicking on the game canvas first
- Check the browser console (F12) for any error messages
- Verify that `game.js` is loaded correctly

## Next Steps

Now that you have your first game running, try modifying the code! The `game.js` file has detailed comments to guide you.

### Suggested Experiments

At the top of `game.js`, try changing these constants:
- **MOVEMENT_SPEED**: Change from 5 to 10 to make the circle faster
- **CIRCLE_COLOR**: Change from `0xffffff` (white) to `0xff0000` (red) or `0x00ff00` (green)
- **CIRCLE_RADIUS**: Make the circle bigger or smaller
- **CANVAS_WIDTH/HEIGHT**: Change the game canvas size

### More Challenges

1. **Debug Mode**: Add `console.log(circle.x, circle.y)` in the update function to see the circle's position
2. **Remove Boundaries**: Comment out the boundary checking code to see what happens
3. **Add a Second Shape**: Try creating another circle with a different color
4. **Change Background**: Modify the `backgroundColor` in the config
5. **Add More Keys**: Use `this.input.keyboard.addKey()` to add WASD controls

### Learning Resources

- Read through all the comments in `game.js` - they explain how everything works
- Check out the `assets/README.md` file to learn about adding images and sounds
- Visit [Phaser.io](https://phaser.io) for official tutorials and documentation

Have fun learning game development with Phaser!
