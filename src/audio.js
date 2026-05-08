// Mood-driven ambient audio. All synthesis nodes route through Phaser's
// WebAudioSoundManager master volume node, so `game.sound.mute` and
// `game.sound.volume` apply naturally — no parallel volume system.
//
// Atmospheres:
//   rainy : pink-ish filtered noise + occasional sharper drops
//   sunny : sparse bird-like chirps (sine glide + envelope)
//   sunset: low ambient pad with slow LFO

const AUDIO_PREF_KEY = 'moodbuddy.audio.enabled';

const Audio = (() => {
    let ctx = null;
    let dest = null;       // Phaser's master volume node (gain feeding destination)
    let localGain = null;  // Our local trim so synth levels don't overpower
    let enabled = localStorage.getItem(AUDIO_PREF_KEY) === '1';
    let current = null;
    let currentAtmos = null;

    function bindToPhaser() {
        if (ctx) return ctx;
        const sound = window.game?.sound;
        if (sound && sound.context) {
            ctx = sound.context;
            const phaserMaster = sound.masterVolumeNode || ctx.destination;
            localGain = ctx.createGain();
            localGain.gain.value = 0.18;
            localGain.connect(phaserMaster);
            dest = localGain;
            // Reflect saved enabled state in Phaser's mute.
            sound.setMute(!enabled);
        } else {
            // Fallback (shouldn't happen post-game-boot).
            const C = window.AudioContext || window.webkitAudioContext;
            if (!C) return null;
            ctx = new C();
            localGain = ctx.createGain();
            localGain.gain.value = 0.18;
            localGain.connect(ctx.destination);
            dest = localGain;
        }
        return ctx;
    }

    function resumeIfNeeded() {
        if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    }

    let noiseBuffer = null;
    function getNoiseBuffer() {
        if (noiseBuffer) return noiseBuffer;
        const dur = 4;
        const sr = ctx.sampleRate;
        const buf = ctx.createBuffer(1, sr * dur, sr);
        const data = buf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < data.length; i++) {
            const w = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + w * 0.0555179;
            b1 = 0.99332 * b1 + w * 0.0750759;
            b2 = 0.96900 * b2 + w * 0.1538520;
            b3 = 0.86650 * b3 + w * 0.3104856;
            b4 = 0.55000 * b4 + w * 0.5329522;
            b5 = -0.7616 * b5 - w * 0.0168980;
            data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
            b6 = w * 0.115926;
        }
        noiseBuffer = buf;
        return buf;
    }

    function startRain() {
        const noise = ctx.createBufferSource();
        noise.buffer = getNoiseBuffer();
        noise.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2200;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 280;
        const g = ctx.createGain();
        g.gain.value = 0;
        g.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 1.2);
        noise.connect(lp).connect(hp).connect(g).connect(dest);
        noise.start();

        let alive = true;
        const dropTimer = () => {
            if (!alive) return;
            const t = ctx.currentTime;
            const dropOsc = ctx.createOscillator();
            dropOsc.type = 'triangle';
            dropOsc.frequency.value = 1100 + Math.random() * 800;
            const dropGain = ctx.createGain();
            dropGain.gain.setValueAtTime(0, t);
            dropGain.gain.linearRampToValueAtTime(0.06, t + 0.005);
            dropGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
            dropOsc.connect(dropGain).connect(dest);
            dropOsc.start(t);
            dropOsc.stop(t + 0.18);
            setTimeout(dropTimer, 500 + Math.random() * 1500);
        };
        setTimeout(dropTimer, 400);

        return {
            stop: () => {
                alive = false;
                const t = ctx.currentTime;
                g.gain.cancelScheduledValues(t);
                g.gain.setValueAtTime(g.gain.value, t);
                g.gain.linearRampToValueAtTime(0, t + 0.6);
                setTimeout(() => { try { noise.stop(); } catch (e) {} }, 800);
            },
        };
    }

    function startSunny() {
        let alive = true;
        const chirp = () => {
            if (!alive) return;
            const t = ctx.currentTime;
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            const f0 = 1800 + Math.random() * 1500;
            osc.frequency.setValueAtTime(f0, t);
            osc.frequency.exponentialRampToValueAtTime(f0 * (1.4 + Math.random() * 0.8), t + 0.07);
            osc.frequency.exponentialRampToValueAtTime(f0, t + 0.16);
            const env = ctx.createGain();
            env.gain.setValueAtTime(0, t);
            env.gain.linearRampToValueAtTime(0.12, t + 0.02);
            env.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
            osc.connect(env).connect(dest);
            osc.start(t);
            osc.stop(t + 0.25);
            setTimeout(chirp, 1500 + Math.random() * 4000);
        };
        setTimeout(chirp, 600);
        return { stop: () => { alive = false; } };
    }

    function startSunset() {
        const a = ctx.createOscillator();
        const b = ctx.createOscillator();
        a.type = 'sine'; b.type = 'sine';
        a.frequency.value = 130;
        b.frequency.value = 196;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.08;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 4;
        lfo.connect(lfoGain).connect(a.detune);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 700;
        const g = ctx.createGain();
        g.gain.value = 0;
        g.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 1.5);
        a.connect(g);
        b.connect(g);
        g.connect(lp).connect(dest);
        a.start(); b.start(); lfo.start();
        return {
            stop: () => {
                const t = ctx.currentTime;
                g.gain.cancelScheduledValues(t);
                g.gain.setValueAtTime(g.gain.value, t);
                g.gain.linearRampToValueAtTime(0, t + 0.8);
                setTimeout(() => {
                    try { a.stop(); b.stop(); lfo.stop(); } catch (e) {}
                }, 1000);
            },
        };
    }

    function startAtmosphere(atmos) {
        if (atmos === 'rainy')  return startRain();
        if (atmos === 'sunny')  return startSunny();
        if (atmos === 'sunset') return startSunset();
        return null;
    }

    return {
        isEnabled: () => enabled,
        setEnabled(v) {
            enabled = !!v;
            localStorage.setItem(AUDIO_PREF_KEY, enabled ? '1' : '0');
            // Drive Phaser's mute state — a single source of truth.
            if (window.game?.sound) window.game.sound.setMute(!enabled);
            if (!enabled && current) {
                current.stop();
                current = null;
            } else if (enabled && currentAtmos) {
                this.setMood(this._lastMood);
            }
        },
        setMood(moodId) {
            this._lastMood = moodId;
            const atmos = MOOD_TO_ROOM[moodId] ?? 'default';
            if (atmos === currentAtmos && current) return;
            if (!enabled) {
                currentAtmos = atmos;
                return;
            }
            bindToPhaser();
            resumeIfNeeded();
            if (current) { current.stop(); current = null; }
            currentAtmos = atmos;
            current = startAtmosphere(atmos);
        },
        stop() {
            if (current) { current.stop(); current = null; }
            currentAtmos = null;
        },
    };
})();
