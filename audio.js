// Combat Sound Engine: loads generated WAV assets and uses Web Audio API synthesis fallback
const SoundEngine = (() => {
    const files = {
        slash: "assets/sfx/slash.wav",
        crit: "assets/sfx/crit.wav",
        fireball: "assets/sfx/fireball.wav",
        dodge: "assets/sfx/dodge.wav",
        levelup: "assets/sfx/levelup.wav",
        victory: "assets/sfx/victory.wav",
        defeat: "assets/sfx/defeat.wav"
    };

    const pool = {};
    let muted = false;
    let ctx = null;

    function ensureContext() {
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) ctx = new AudioCtx();
        }
        if (ctx && ctx.state === "suspended") {
            ctx.resume().catch(() => {});
        }
        return ctx;
    }

    function preload() {
        Object.keys(files).forEach((key) => {
            const audio = new Audio(files[key]);
            audio.preload = "auto";
            audio.volume = 0.72;
            pool[key] = audio;
        });
    }

    function playSynthFallback(type) {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (type === "slash") {
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(620, now);
            osc.frequency.exponentialRampToValueAtTime(140, now + 0.16);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            osc.start(now);
            osc.stop(now + 0.18);
        } else if (type === "crit") {
            osc.type = "square";
            osc.frequency.setValueAtTime(180, now);
            osc.frequency.exponentialRampToValueAtTime(55, now + 0.35);
            gain.gain.setValueAtTime(0.32, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
            osc.start(now);
            osc.stop(now + 0.35);
        } else if (type === "fireball") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(130, now);
            osc.frequency.exponentialRampToValueAtTime(50, now + 0.42);
            gain.gain.setValueAtTime(0.35, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
            osc.start(now);
            osc.stop(now + 0.42);
        } else if (type === "dodge") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(340, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            osc.start(now);
            osc.stop(now + 0.16);
        } else {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(type === "defeat" ? 260 : 523.25, now);
            osc.frequency.setValueAtTime(type === "defeat" ? 196 : 783.99, now + 0.14);
            gain.gain.setValueAtTime(0.24, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
            osc.start(now);
            osc.stop(now + 0.42);
        }
    }

    function play(type) {
        if (muted) return;
        ensureContext();
        const base = pool[type];
        if (base) {
            try {
                const clone = base.cloneNode(true);
                clone.volume = 0.72;
                const p = clone.play();
                if (p && typeof p.catch === "function") {
                    p.catch(() => playSynthFallback(type));
                }
                return;
            } catch (_) {
                playSynthFallback(type);
                return;
            }
        }
        playSynthFallback(type);
    }

    function setMuted(val) {
        muted = !!val;
        return muted;
    }

    function isMuted() {
        return muted;
    }

    preload();
    return { play, setMuted, isMuted, ensureContext };
})();
