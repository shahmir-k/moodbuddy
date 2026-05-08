// Utilities shared across scenes.

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

// Today as a YYYY-MM-DD string in local time.
function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

// Days between two YYYY-MM-DD strings (b - a). Negative if b < a.
function daysBetween(a, b) {
    const ms = new Date(b) - new Date(a);
    return Math.round(ms / (1000 * 60 * 60 * 24));
}

// Walk an image's pixels and turn near-white background into transparency,
// using a 4-connected flood fill from the edges so internal whites
// (e.g. eye highlights) are preserved.
function chromaKeyEdgeWhite(scene, srcKey, dstKey, threshold = 230) {
    const src = scene.textures.get(srcKey).getSourceImage();
    const w = src.width, h = src.height;
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(src, 0, 0);
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const visited = new Uint8Array(w * h);
    const isBg = (idx) => {
        const i = idx * 4;
        return d[i] >= threshold && d[i + 1] >= threshold && d[i + 2] >= threshold;
    };
    const stack = [];
    for (let x = 0; x < w; x++) { stack.push(x); stack.push((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { stack.push(y * w); stack.push(y * w + (w - 1)); }
    while (stack.length) {
        const idx = stack.pop();
        if (visited[idx]) continue;
        if (!isBg(idx)) continue;
        visited[idx] = 1;
        d[idx * 4 + 3] = 0;
        const x = idx % w, y = (idx - x) / w;
        if (x > 0) stack.push(idx - 1);
        if (x < w - 1) stack.push(idx + 1);
        if (y > 0) stack.push(idx - w);
        if (y < h - 1) stack.push(idx + w);
    }
    ctx.putImageData(img, 0, 0);
    scene.textures.addCanvas(dstKey, canvas);
}

// Phaser button helper: rounded rect with text, hover + press feedback.
function makeButton(scene, x, y, label, opts = {}) {
    const w = opts.width ?? 220;
    const h = opts.height ?? 56;
    const fill = opts.fill ?? 0x4a90e2;
    const fillHover = opts.fillHover ?? 0x6aa6ec;
    const radius = opts.radius ?? 12;

    const container = scene.add.container(x, y);
    const bg = scene.add.graphics();
    const draw = (color) => {
        bg.clear();
        bg.fillStyle(color, 1);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
        bg.lineStyle(3, 0x222222, 1);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
    };
    draw(fill);
    const text = scene.add.text(0, 0, label, {
        fontFamily: 'Arial',
        fontSize: opts.fontSize ?? '20px',
        fontStyle: 'bold',
        color: opts.textColor ?? '#ffffff',
    }).setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerover', () => draw(fillHover));
    container.on('pointerout', () => draw(fill));
    container.on('pointerdown', () => container.setScale(0.96));
    container.on('pointerup', () => container.setScale(1));
    if (opts.onClick) container.on('pointerup', opts.onClick);
    return container;
}
