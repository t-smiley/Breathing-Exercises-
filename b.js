/* =====================================================================
   BREATHING CATALOG
   Every step now carries its own settings:
     stage    = the word shown in the circle
     duration = seconds
     scale    = how big the circle should be at the END of the step (1 = small/empty lungs, 1.35 = big/full lungs)
     tone     = which sound cue to play: "in", "hold", "out" or "sip" (the extra sip in the Sigh)
   Knowing the size per step fixes the old bugs (the Box hold after the exhale and the Sigh's 2nd inhale).
   ===================================================================== */
const breathingCatalog = [
    {
        id: "478", title: "4-7-8 Relaxing Breath", tag: "Sleep & Calm",
        desc: "Popularized by Dr. Andrew Weil. A slow rhythm with a long exhale that many people find calming before sleep.",
        pattern: [
            { stage: "Inhale", duration: 4, scale: 1.35, tone: "in" },
            { stage: "Hold",   duration: 7, scale: 1.35, tone: "hold" },
            { stage: "Exhale", duration: 8, scale: 1,    tone: "out" }
        ]
    },
    {
        id: "box", title: "Box Breathing (4-4-4-4)", tag: "Focus & Calm",
        desc: "A steady four-part rhythm often used to stay focused and composed under pressure.",
        pattern: [
            { stage: "Inhale", duration: 4, scale: 1.35, tone: "in" },
            { stage: "Hold",   duration: 4, scale: 1.35, tone: "hold" },   // lungs full: circle stays big
            { stage: "Exhale", duration: 4, scale: 1,    tone: "out" },
            { stage: "Hold",   duration: 4, scale: 1,    tone: "hold" }    // lungs empty: circle stays small (bug fixed)
        ]
    },
    {
        id: "physiological", title: "Physiological Sigh", tag: "Quick Reset",
        desc: "A double inhale followed by a long exhale. Many people use it for a quick reset when stress spikes.",
        pattern: [
            { stage: "Inhale (Nose)", duration: 2, scale: 1.2, tone: "in" },
            { stage: "Inhale More",   duration: 1, scale: 1.4, tone: "sip" },  // grows again = you can see the extra sip
            { stage: "Exhale (Mouth)", duration: 6, scale: 1,   tone: "out" }
        ]
    },
    {
        id: "diaphragmatic", title: "Belly / Diaphragmatic", tag: "Core Grounding",
        desc: "Deep belly breathing that uses the diaphragm and may help the body slow down and relax.",
        pattern: [
            { stage: "Deep Inhale", duration: 4, scale: 1.35, tone: "in" },
            { stage: "Pause",       duration: 2, scale: 1.35, tone: "hold" },
            { stage: "Slow Exhale", duration: 6, scale: 1,    tone: "out" }
        ]
    },
    {
        id: "coherence", title: "Resonance Coherence (5-5)", tag: "Heart Rate Balance",
        desc: "About 6 breaths per minute: a smooth, even rhythm that many people find balancing.",
        pattern: [
            { stage: "Inhale", duration: 5, scale: 1.35, tone: "in" },
            { stage: "Exhale", duration: 5, scale: 1,    tone: "out" }
        ]
    },
    {
        id: "711", title: "7-11 Deep Anxiety Relief", tag: "Anxious Moments",
        desc: "Breathing out for longer than you breathe in may help the body settle when you feel anxious.",
        pattern: [
            { stage: "Inhale", duration: 7,  scale: 1.35, tone: "in" },
            { stage: "Exhale", duration: 11, scale: 1,    tone: "out" }
        ]
    },
    {
        id: "equal", title: "Sama Vritti (Equal Breath)", tag: "Balance & Harmony",
        desc: "A yoga technique with equal in and out breaths, for steadiness and balance.",
        pattern: [
            { stage: "Inhale", duration: 4, scale: 1.35, tone: "in" },
            { stage: "Exhale", duration: 4, scale: 1,    tone: "out" }
        ]
    },
    {
        id: "energizing", title: "Awakening Breath (4-2-2)", tag: "Morning Energy",   // title fixed to match the pattern
        desc: "A brisk inhale with short pauses to help you feel more alert in the morning.",
        pattern: [
            { stage: "Power Inhale", duration: 4, scale: 1.35, tone: "in" },
            { stage: "Hold",         duration: 2, scale: 1.35, tone: "hold" },
            { stage: "Quick Exhale", duration: 2, scale: 1,    tone: "out" }
        ]
    }
];

/* "I feel..." picker: each feeling points to one technique (by id) plus a short reason.
   Panic gets the Sigh because it has NO breath holds, which can feel hard when panicking. */
const feelings = {
    panic:  { id: "physiological", note: "No breath holds here, just a gentle double inhale and a long, slow exhale to help you settle." },
    sleep:  { id: "478",           note: "A slow rhythm with a long exhale, popular for winding down before sleep." },
    focus:  { id: "box",           note: "Even, steady breaths to sharpen your attention." },
    energy: { id: "energizing",    note: "A brisk inhale with short pauses to help you wake up." }
};

/* ---------------- STATE (values that change while the page is used) ---------------- */
let selectedExercise = breathingCatalog[0];
let isRunning = false;        // a session has started
let isPaused = false;         // ...and is currently paused
let currentStepIdx = 0;       // which step of the pattern we are on
let stepSecondsLeft = 0;      // seconds left in this step
let mainTimerLoop = null;     // the 1-second timer

let sessionMinutes = 3;       // chosen length
let totalRounds = 1;          // how many full cycles fit in that length
let roundsDone = 0;           // cycles finished so far
let totalSeconds = 0;         // total length of the session in seconds
let elapsedSeconds = 0;       // seconds used so far

const $ = id => document.getElementById(id);   // short helper: $("x") = document.getElementById("x")

document.addEventListener("DOMContentLoaded", () => {
    renderCatalog();
    setupControls();
    setupReflection();
    setupOceanExtras();
    loadExercise(breathingCatalog[0]);
});

/* ---------------- CATALOG ---------------- */
function renderCatalog() {
    const grid = $("exerciseGrid");
    grid.innerHTML = "";
    breathingCatalog.forEach(ex => {
        const card = document.createElement("div");
        card.className = `ex-card ${ex.id === selectedExercise.id ? "active" : ""}`;
        card.id = `card-${ex.id}`;
        card.onclick = () => selectExercise(ex);
        const patternString = ex.pattern.map(p => p.duration).join("-");
        card.innerHTML = `
            <h3>${ex.title}</h3>
            <p>${ex.desc}</p>
            <span class="ex-pattern">Pattern: ${patternString}s</span>`;
        grid.appendChild(card);
    });
}

// One place that handles "the person chose a technique" (from a card or from the picker)
function selectExercise(ex) {
    stopSession();
    loadExercise(ex);
    document.querySelectorAll(".ex-card").forEach(c => c.classList.toggle("active", c.id === `card-${ex.id}`));
    document.querySelectorAll(".pick-btn").forEach(b => b.classList.remove("active"));
}

function loadExercise(ex) {
    selectedExercise = ex;
    $("activeExerciseTitle").textContent = ex.title;
    $("activeBadge").textContent = ex.tag;
    $("exerciseDescription").textContent = ex.desc;
    $("breathInstruction").textContent = "Tap Start";
    $("breathTimer").textContent = "";
    planSession();
}

/* ---------------- SESSION PLANNING + PROGRESS ---------------- */
// Work out how many full cycles fit in the chosen minutes, so a session always ends after a COMPLETE breath
function planSession() {
    const cycleSeconds = selectedExercise.pattern.reduce((sum, step) => sum + step.duration, 0);
    totalRounds = Math.max(1, Math.round((sessionMinutes * 60) / cycleSeconds));
    totalSeconds = totalRounds * cycleSeconds;
    elapsedSeconds = 0;
    roundsDone = 0;
    $("progressFill").style.width = "0%";
    $("progressLabel").textContent = `${sessionMinutes} min · ${totalRounds} rounds`;
}

function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;   // padStart makes 5 into "05"
}

function updateProgress() {
    const round = Math.min(roundsDone + 1, totalRounds);
    $("progressLabel").textContent = `Round ${round} of ${totalRounds} · ${formatTime(totalSeconds - elapsedSeconds)} left`;
    $("progressFill").style.width = `${(elapsedSeconds / totalSeconds) * 100}%`;
}

/* ---------------- BUTTONS ---------------- */
function setupControls() {
    // Start / Pause / Resume is ONE button that does a different job depending on the state
    $("startBreathBtn").onclick = () => {
        if (!isRunning) startSession();
        else if (isPaused) resumeSession();
        else pauseSession();
    };
    $("resetBreathBtn").onclick = stopSession;

    // Session length buttons
    document.querySelectorAll(".len-btn").forEach(btn => {
        btn.onclick = () => {
            stopSession();
            sessionMinutes = Number(btn.dataset.min);          // data-min="3" in the HTML becomes 3
            document.querySelectorAll(".len-btn").forEach(b => b.classList.toggle("active", b === btn));
            planSession();
        };
    });

    // "I feel..." picker
    document.querySelectorAll(".pick-btn").forEach(btn => {
        btn.onclick = () => {
            const choice = feelings[btn.dataset.feel];
            const ex = breathingCatalog.find(e => e.id === choice.id);
            selectExercise(ex);
            btn.classList.add("active");
            $("pickHint").textContent = `${ex.title}: ${choice.note} Press Start when you're ready.`;
        };
    });

    // Sound cue toggle
    $("cueBtn").onclick = () => {
        cuesOn = !cuesOn;
        $("cueBtn").textContent = cuesOn ? "🔔 Cues On" : "🔕 Cues Off";
    };
}

/* ---------------- RUNNING A SESSION ---------------- */
function startSession() {
    hideEndPanel();
    isRunning = true;
    isPaused = false;
    currentStepIdx = 0;
    planSession();
    $("startBreathBtn").textContent = "⏸ Pause";
    $("breathStage").classList.add("active");      // ripples on
    executeStep();
}

// Set up one step of the pattern: text, circle size, sound, then start the countdown
function executeStep() {
    if (!isRunning) return;
    const step = selectedExercise.pattern[currentStepIdx];
    stepSecondsLeft = step.duration;

    $("breathInstruction").textContent = step.stage;
    $("breathTimer").textContent = stepSecondsLeft;
    moveCircle(step, step.duration);
    playTone(TONES[step.tone]);
    runTimer();
}

// Colour class + smooth size change. The inline style decides the SIZE (from step.scale).
function moveCircle(step, seconds) {
    const circle = $("breathCircle");
    const colourClass = (step.tone === "in" || step.tone === "sip") ? "inhale" : step.tone === "hold" ? "hold" : "exhale";
    circle.className = `breath-circle-outer ${colourClass}`;
    circle.style.transition = `transform ${seconds}s ease-in-out`;
    circle.style.transform = `scale(${step.scale})`;
}

// The 1-second heartbeat of the session
function runTimer() {
    clearInterval(mainTimerLoop);
    mainTimerLoop = setInterval(() => {
        stepSecondsLeft--;
        elapsedSeconds++;
        updateProgress();
        if (stepSecondsLeft > 0) {
            $("breathTimer").textContent = stepSecondsLeft;
        } else {
            clearInterval(mainTimerLoop);
            nextStep();
        }
    }, 1000);
}

function nextStep() {
    currentStepIdx++;
    if (currentStepIdx >= selectedExercise.pattern.length) {   // finished one full cycle
        currentStepIdx = 0;
        roundsDone++;
        if (roundsDone >= totalRounds) {                       // finished all rounds
            finishSession();
            return;
        }
    }
    executeStep();
}

// Real pause: freeze the countdown AND the circle at its current size
function pauseSession() {
    isPaused = true;
    clearInterval(mainTimerLoop);
    const circle = $("breathCircle");
    const frozenSize = getComputedStyle(circle).transform;   // the size right now, mid-animation
    circle.style.transition = "none";
    circle.style.transform = frozenSize;
    $("breathStage").classList.remove("active");
    $("startBreathBtn").textContent = "▶ Resume";
}

function resumeSession() {
    isPaused = false;
    const step = selectedExercise.pattern[currentStepIdx];
    const circle = $("breathCircle");
    void circle.offsetWidth;                                 // forces the browser to apply "frozen" before animating again
    circle.style.transition = `transform ${stepSecondsLeft}s ease-in-out`;
    circle.style.transform = `scale(${step.scale})`;         // finish the rest of this step's movement
    $("breathStage").classList.add("active");
    $("startBreathBtn").textContent = "⏸ Pause";
    runTimer();
}

// Full reset (Reset button, new technique, new length)
function stopSession() {
    isRunning = false;
    isPaused = false;
    clearInterval(mainTimerLoop);
    $("startBreathBtn").textContent = "▶ Start Session";
    $("breathInstruction").textContent = "Ready";
    $("breathTimer").textContent = "";
    $("breathStage").classList.remove("active");
    resetCircle();
    planSession();
}

function resetCircle() {
    const circle = $("breathCircle");
    circle.className = "breath-circle-outer";
    circle.style.transition = "transform 0.8s ease-in-out";
    circle.style.transform = "scale(1)";
}

// Session complete: soft chime, "Well done", and the reflection panel
function finishSession() {
    isRunning = false;
    clearInterval(mainTimerLoop);
    $("breathStage").classList.remove("active");
    $("startBreathBtn").textContent = "▶ Start Session";
    $("breathInstruction").textContent = "Well done 🌊";
    $("breathTimer").textContent = "";
    $("progressFill").style.width = "100%";
    $("progressLabel").textContent = "Session complete";
    resetCircle();
    playEndChime();
    showEndPanel();
}

/* =====================================================================
   SOFT SOUND CUES (Web Audio API: sounds made by code, no sound files)
   Three notes from one C major chord, so they always sound good together:
   inhale = G (higher, "lifting"), hold = E (middle, "steady"), exhale = C (lower, "settling")
   ===================================================================== */
const TONES = { in: 392.00, hold: 329.63, out: 261.63, sip: 523.25 };   // G4, E4, C4, C5 in Hz
let audioCtx = null;      // the browser's audio engine, created the first time it is needed
let cuesOn = true;
const CUE_VOLUME = 0.12;  // very low on purpose (max is 1)

function getAudioCtx() {
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();   // browsers start it "asleep" until a click
    return audioCtx;
}

function playTone(freq, delay = 0) {
    if (!cuesOn) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const t = ctx.currentTime + delay;

    // The "gain" is a volume knob: 0 -> soft peak -> fades to silence, so there is no sharp "beep" start or end
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(CUE_VOLUME, t + 0.4);          // fade in over 0.4s
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);          // fade out over the next 1.4s
    gain.connect(ctx.destination);

    // Two sine waves per cue: the note, plus the same note one octave lower (quieter) for warmth
    [freq, freq / 2].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const level = ctx.createGain();
        osc.type = "sine";                    // the softest, smoothest wave shape
        osc.frequency.value = f;
        level.gain.value = i === 0 ? 1 : 0.5;
        osc.connect(level);
        level.connect(gain);
        osc.start(t);
        osc.stop(t + 1.9);
    });
}

// The three notes of the chord, one after another, as a gentle "finished" sound
function playEndChime() {
    playTone(TONES.out, 0);
    playTone(TONES.hold, 0.3);
    playTone(TONES.in, 0.6);
}

/* =====================================================================
   REFLECTION (optional) + SAVING IN THE BACKGROUND
   Saved in the browser's localStorage under one shared name. Any page on the same site
   (like your Mood Tracker) can read it, and nobody has to be sent anywhere.
   ===================================================================== */
const LOG_KEY = "healingPages_moodLog";
const MOOD_LABELS = { 1: "Low", 2: "Okay", 3: "Good", 4: "Great" };
let chosenMood = null;

function setupReflection() {
    document.querySelectorAll(".mood-btn").forEach(btn => {
        btn.onclick = () => {
            chosenMood = Number(btn.dataset.mood);
            document.querySelectorAll(".mood-btn").forEach(b => b.classList.toggle("active", b === btn));
            $("saveReflectBtn").disabled = false;      // can save once a mood is picked
        };
    });
    $("saveReflectBtn").onclick = saveReflection;
    $("skipReflectBtn").onclick = hideEndPanel;       // skipping saves nothing
}

function showEndPanel() {
    chosenMood = null;
    document.querySelectorAll(".mood-btn").forEach(b => b.classList.remove("active"));
    $("reflectNote").value = "";
    $("saveReflectBtn").disabled = true;
    $("reflectFields").hidden = false;
    $("savedMsg").hidden = true;
    $("endPanel").hidden = false;
}

function hideEndPanel() {
    $("endPanel").hidden = true;
}

function saveReflection() {
    const entry = {
        id: Date.now(),                              // unique number from the clock
        date: new Date().toISOString(),              // e.g. "2026-10-29T14:05:00.000Z"
        source: "breathe",                           // so the Mood Tracker knows where it came from
        technique: selectedExercise.title,
        minutes: sessionMinutes,
        rounds: totalRounds,
        mood: chosenMood,                            // 1 to 4
        moodLabel: MOOD_LABELS[chosenMood],
        note: $("reflectNote").value.trim()
    };
    try {
        const log = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");   // old entries (or an empty list)
        log.push(entry);
        localStorage.setItem(LOG_KEY, JSON.stringify(log));
        $("savedMsg").textContent = "Saved ✓ Stored on this device only.";
    } catch (err) {
        $("savedMsg").textContent = "Couldn't save on this device.";
    }
    $("reflectFields").hidden = true;
    $("savedMsg").hidden = false;
}

/* =====================================================================
   OCEAN SOUND + VIDEO + CLICK RIPPLES (same as before)
   ===================================================================== */
const waveSound = $("waveSound");
let soundOn = true;
let fadeTimer = null;
const MAX_VOLUME = 0.6;

function playWaves() {
    waveSound.play().catch(err => console.log("Sound blocked:", err));
    fadeAudio(MAX_VOLUME, 2000);
}

function fadeAudio(target, ms) {
    clearInterval(fadeTimer);
    const stepSize = 0.03;
    fadeTimer = setInterval(() => {
        const diff = target - waveSound.volume;
        if (Math.abs(diff) <= stepSize) {
            waveSound.volume = target;
            clearInterval(fadeTimer);
            if (target === 0) waveSound.pause();
        } else {
            waveSound.volume = Math.min(1, Math.max(0, waveSound.volume + Math.sign(diff) * stepSize));
        }
    }, ms / (MAX_VOLUME / stepSize));
}

function setupOceanExtras() {
    const soundBtn = $("soundBtn");
    waveSound.volume = 0;

    // Waves play from page load. Browsers often block that until the first click/tap/key, so those start it too.
    if (soundOn) playWaves();
    function startOnFirstTouch() {
        if (soundOn && waveSound.paused) playWaves();
    }
    ["click", "keydown", "touchstart"].forEach(evt => {
        document.addEventListener(evt, startOnFirstTouch, { once: true });
    });

    soundBtn.onclick = () => {
        soundOn = !soundOn;
        soundBtn.textContent = soundOn ? "🔊 Waves On" : "🔇 Waves Off";
        if (soundOn) playWaves();
        if (!soundOn) fadeAudio(0, 800);
    };

    $("bgVideo").play().catch(() => {});

    // Click ripple: a ring appears wherever the page is clicked
    document.addEventListener("click", (e) => {
        const ring = document.createElement("div");
        ring.className = "click-ripple";
        ring.style.left = e.clientX + "px";
        ring.style.top = e.clientY + "px";
        document.body.appendChild(ring);
        ring.addEventListener("animationend", () => ring.remove());
    });
}
