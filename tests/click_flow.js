// Click-flow integration test for moodbuddy.
//
// Phaser's MouseManager listens for native MouseEvents on the canvas, not
// PointerEvents. This runner dispatches real `mousemove`/`mousedown`/`mouseup`
// events so Phaser's hit-testing actually fires on interactive containers.
//
// Run from devtools after the page loads:
//
//   const { runClickFlow } = await import('./tests/click_flow.js');
//   const report = await runClickFlow();
//   console.table(report.all);
//
// The function returns { passed, total, failed, all }. `all` is the per-step
// log; `failed` is empty on a clean run.

export async function runClickFlow() {
    const canvas = document.querySelector('canvas');
    const rect = canvas.getBoundingClientRect();
    const sx = rect.width / 800, sy = rect.height / 600;

    function clickAt(x, y) {
        const opts = {
            bubbles: true, cancelable: true, view: window,
            clientX: rect.left + x * sx, clientY: rect.top + y * sy, button: 0,
        };
        for (const ev of ['mousemove', 'mousedown', 'mouseup']) {
            canvas.dispatchEvent(new MouseEvent(ev, opts));
        }
    }
    function activeKeys() {
        return game.scene.scenes.filter(s => s.scene.isActive()).map(s => s.scene.key);
    }
    function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

    const results = [];
    const step = (name, expected) => {
        const a = activeKeys();
        results.push({ name, expected, active: a, ok: a.includes(expected) });
    };
    const assertEq = (name, actual, expected) => {
        results.push({ name, expected, active: actual, ok: actual === expected });
    };

    // Reset state and reload the start scene. Mark onboarded=true so the
    // post-creator tutorial doesn't intercept the test flow; onboarding has
    // its own coverage below if expanded.
    localStorage.removeItem('moodbuddy.v1');
    Storage.init();
    Storage.setOnboarded();
    game.scene.scenes.forEach(s => { if (s.scene.isActive()) game.scene.stop(s.scene.key); });
    game.scene.start('CharacterCreator');

    await wait(400);
    step('initial → CharacterCreator', 'CharacterCreator');

    // Picker row layout: y=470, 4 cells of 90 wide, 14 gap. startX = 244.
    clickAt(348, 470);
    await wait(150);
    assertEq('thumb 2 selects blonde_dress', game.scene.getScene('CharacterCreator').selectedId, 'blonde_dress');

    clickAt(400, 560);          // Confirm
    await wait(400);
    step('confirm → Home', 'Home');

    clickAt(670, 130);          // Log Mood
    await wait(400);
    step('Log Mood → MoodLog', 'MoodLog');

    clickAt(70, 160);           // Happy emoji
    await wait(150);
    const ml = game.scene.getScene('MoodLog');
    assertEq('happy emoji selected', ml.selectedMood, 'happy');

    clickAt(460, 340);          // Intensity 4
    await wait(150);
    assertEq('intensity set to 4', ml.intensity, 4);

    clickAt(530, 530);          // Next
    await wait(400);
    step('Next → Journal', 'Journal');

    clickAt(270, 540);          // Skip
    await wait(400);
    step('Skip → Home', 'Home');

    clickAt(670, 200);          // History
    await wait(400);
    step('History → Stats', 'Stats');

    clickAt(400, 560);          // Stats Back
    await wait(400);
    step('Stats Back → Home', 'Home');

    clickAt(670, 270);          // Wardrobe
    await wait(400);
    step('Wardrobe → Wardrobe', 'Wardrobe');

    clickAt(400, 560);          // Wardrobe Back
    await wait(400);
    step('Wardrobe Back → Home', 'Home');

    const passed = results.filter(r => r.ok).length;
    const failed = results.filter(r => !r.ok);
    return { passed, total: results.length, failed, all: results };
}
