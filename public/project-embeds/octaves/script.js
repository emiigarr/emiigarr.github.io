const videoElement = document.getElementById('webcam');
const canvasElement = document.getElementById('output_canvas');
const canvasCtx = canvasElement.getContext('2d');
const statusText = document.getElementById('status');
const legendList = document.getElementById('legend-list');

let pluckSynth;
let baseFrequency = 261.63; // middle C

let activeRatio = 1.0;
let activeColor = "#ff3333";
let activeNoteName = "Do";

let vibrateTime = 0;
let prevPluckY = null;

// Track string vertical position
let currentStringY = 0;

let flyingNotes = [];
let octaveGlowTime = 0; // extra celebration burst timer, separate from the normal pluck vibration

// =====================
// THE SCALE — real 5-limit just-intonation ratios, expressed as string-length
// fractions (frequency ∝ 1/length, so ratio 1/2 really does double the pitch).
// `isCore` marks the three consonances Pythagoras is historically credited with
// discovering by dividing a string: the fourth (3/4), the fifth (2/3), and the
// octave (1/2). The rest of the scale was filled in by later musicians building
// on that same "simple ratios = consonance" insight.
// =====================
const magicRatios = [
    { ratio: 1.0,    fraction: "1/1",  note: "Do",  color: "#ff3333", isCore: false, label: "The open string — the starting note" },
    { ratio: 0.8889, fraction: "8/9",  note: "Re",  color: "#ff9933", isCore: false, label: "A whole step up" },
    { ratio: 0.8,    fraction: "4/5",  note: "Mi",  color: "#ffff66", isCore: false, label: "A third" },
    { ratio: 0.75,   fraction: "3/4",  note: "Fa",  color: "#66ff66", isCore: true,  label: "The Fourth — one of Pythagoras's first discoveries" },
    { ratio: 0.6667, fraction: "2/3",  note: "Sol", color: "#33ccff", isCore: true,  label: "The Fifth — Pythagoras's favorite interval" },
    { ratio: 0.6,    fraction: "3/5",  note: "La",  color: "#9966ff", isCore: false, label: "A sixth" },
    { ratio: 0.5333, fraction: "8/15", note: "Ti",  color: "#ff66ff", isCore: false, label: "A step from the octave" },
    { ratio: 0.5,    fraction: "1/2",  note: "Do",  color: "#ff007f", isCore: true,  label: "The OCTAVE — half the string, same note, twice as high!" }
];

function resizeCanvas() {
    canvasElement.width = window.innerWidth;
    canvasElement.height = window.innerHeight;
    currentStringY = canvasElement.height / 2; // Default to middle
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// =====================
// LEGEND — static list of the 8 notes, highlighted live as the fretting hand
// moves. Built once from magicRatios so it can never drift out of sync.
// =====================
function buildLegend() {
    if (!legendList) return;
    legendList.innerHTML = magicRatios
        .map((m, i) => `
            <li id="legend-${i}" class="${m.isCore ? 'core' : ''}">
                <span class="legend-star">${m.isCore ? '★' : ''}</span>
                <span class="legend-fraction">${m.fraction}</span>
                <span class="legend-note">${m.note}</span>
            </li>
        `)
        .join("");
}
buildLegend();

function highlightLegend(activeIndex) {
    if (!legendList) return;
    magicRatios.forEach((_, i) => {
        const el = document.getElementById(`legend-${i}`);
        if (el) el.classList.toggle("active", i === activeIndex);
    });
}

// =====================
// AUDIO — Tone.js PluckSynth: a physically-modeled (Karplus-Strong) plucked
// string, a real quality step up from a bare oscillator.
// =====================
function initAudio() {
    if (!pluckSynth) pluckSynth = new Tone.PluckSynth().toDestination();
}

async function playNote(ratio, isOctave) {
    if (!pluckSynth) return;
    await Tone.start();
    const frequency = baseFrequency / ratio;
    pluckSynth.triggerAttack(frequency);
    vibrateTime = 20;

    if (isOctave) {
        // Let the ear compare: sound the open-string (fundamental) note right
        // alongside the octave note, so the doubled-frequency relationship is
        // audible, not just labeled.
        pluckSynth.triggerAttack(baseFrequency, Tone.now() + 0.18);
        octaveGlowTime = 30;
    }
}

function getDistance(p1, p2) {
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

function getSnappedRatio(rawX) {
    let closest = 1.0;
    let closestName = "1/1 - Do";
    let closestColor = "#ff3333";
    let closestNote = "Do";
    let closestIndex = 0;
    let minDiff = 1.0;
    let lengthRatio = Math.max(0.1, Math.min(1.0, rawX));

    for (let i = 0; i < magicRatios.length; i++) {
        const magic = magicRatios[i];
        let diff = Math.abs(lengthRatio - magic.ratio);
        if (diff < 0.04) {
            minDiff = diff;
            closest = magic.ratio;
            closestName = `${magic.fraction} - ${magic.note}`;
            closestColor = magic.color;
            closestNote = magic.note;
            closestIndex = i;
        }
    }

    if (minDiff < 0.04) {
        return { ratio: closest, name: closestName, color: closestColor, note: closestNote, index: closestIndex, snapped: true };
    }
    return { ratio: lengthRatio, name: "In-Between Note", color: "#ffffff", note: "~", index: -1, snapped: false };
}

function onResults(results) {
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

    if (results.image) {
        canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);
    }

    const totalWidth = canvasElement.width;
    let currentHandX = totalWidth;
    let label = "1/1 - Do";
    let activeFretHand = null;
    let activePluckHand = null;
    const pinchThreshold = 0.06;

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        for (let landmarks of results.multiHandLandmarks) {
            let distance = getDistance(landmarks[4], landmarks[8]);
            if (distance < pinchThreshold) {
                activeFretHand = landmarks;
            } else {
                activePluckHand = landmarks;
            }
        }
    }

    // --- 0. Ghost string: the FULL, undivided string, always visible as a
    // faint reference so the current fraction is always seen against the
    // whole — this is the direct visual answer to "a string divided into
    // fractions." ---
    canvasCtx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    canvasCtx.lineWidth = 2;
    canvasCtx.setLineDash([2, 6]);
    canvasCtx.beginPath();
    canvasCtx.moveTo(0, canvasElement.height / 2);
    canvasCtx.lineTo(totalWidth, canvasElement.height / 2);
    canvasCtx.stroke();
    canvasCtx.setLineDash([]);

    // Fraction tick marks along the ghost string — starred (core) ratios get a
    // brighter, thicker tick.
    magicRatios.forEach((m) => {
        const tx = totalWidth * m.ratio;
        const ty = canvasElement.height / 2;
        canvasCtx.beginPath();
        canvasCtx.moveTo(tx, ty - (m.isCore ? 14 : 8));
        canvasCtx.lineTo(tx, ty + (m.isCore ? 14 : 8));
        canvasCtx.strokeStyle = m.isCore ? m.color : "rgba(255,255,255,0.35)";
        canvasCtx.lineWidth = m.isCore ? 3 : 1.5;
        canvasCtx.stroke();
    });

    let activeIndex = -1;

    // --- 1. Process Fretting Hand (Updates String Height & Length) ---
    if (activeFretHand) {
        const ratioData = getSnappedRatio(activeFretHand[8].x);
        activeRatio = ratioData.ratio;
        activeColor = ratioData.color;
        activeNoteName = ratioData.note;
        activeIndex = ratioData.index;

        currentHandX = totalWidth * activeRatio;
        currentStringY = activeFretHand[8].y * canvasElement.height;

        label = ratioData.name;

        canvasCtx.beginPath();
        canvasCtx.arc(currentHandX, currentStringY, 20, 0, 2 * Math.PI);
        canvasCtx.fillStyle = ratioData.snapped ? activeColor : "rgba(255, 255, 255, 0.5)";
        canvasCtx.fill();
        canvasCtx.lineWidth = 3;
        canvasCtx.strokeStyle = "white";
        canvasCtx.stroke();

        // Fraction label right at the fret point, not just in the corner status.
        if (ratioData.snapped) {
            canvasCtx.save();
            canvasCtx.translate(currentHandX, currentStringY - 30);
            canvasCtx.scale(-1, 1); // counteract the mirrored canvas
            canvasCtx.font = "bold 16px sans-serif";
            canvasCtx.textAlign = "center";
            canvasCtx.fillStyle = activeColor;
            canvasCtx.fillText(ratioData.name, 0, 0);
            canvasCtx.restore();
        }
    } else {
        activeRatio = 1.0;
        activeColor = "#ff3333";
        activeNoteName = "Do";
        activeIndex = 0;
        currentHandX = totalWidth;
        currentStringY += (canvasElement.height / 2 - currentStringY) * 0.1;
    }

    statusText.innerText = `Note: ${label}`;
    statusText.style.color = activeColor;
    highlightLegend(activeIndex);

    // --- 2. Process Plucking Hand ---
    if (activePluckHand) {
        let currentPluckY = activePluckHand[8].y * canvasElement.height;
        let pluckX = activePluckHand[8].x * canvasElement.width;

        canvasCtx.beginPath();
        canvasCtx.arc(pluckX, currentPluckY, 10, 0, 2 * Math.PI);
        canvasCtx.fillStyle = "yellow";
        canvasCtx.fill();

        if (prevPluckY !== null) {
            if (((prevPluckY < currentStringY && currentPluckY >= currentStringY) ||
                 (prevPluckY > currentStringY && currentPluckY <= currentStringY)) &&
                 pluckX <= currentHandX) {

                const isOctave = activeRatio === 0.5;
                playNote(activeRatio, isOctave);

                flyingNotes.push({
                    text: activeNoteName,
                    x: pluckX,
                    y: currentStringY,
                    vx: (Math.random() - 0.5) * 4,
                    vy: -3 - (Math.random() * 3),
                    alpha: 1.0,
                    color: activeColor
                });

                if (isOctave) {
                    flyingNotes.push({
                        text: "OCTAVE! 🎉",
                        x: pluckX,
                        y: currentStringY - 40,
                        vx: 0,
                        vy: -1.5,
                        alpha: 1.0,
                        color: "#ff007f"
                    });
                }
            }
        }
        prevPluckY = currentPluckY;
    } else {
        prevPluckY = null;
    }

    // --- 3. Draw the String (Dynamic Height) ---
    canvasCtx.lineWidth = 6;

    canvasCtx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    canvasCtx.beginPath();
    canvasCtx.moveTo(currentHandX, currentStringY);
    canvasCtx.lineTo(totalWidth, currentStringY);
    canvasCtx.stroke();

    canvasCtx.strokeStyle = "rgba(255, 255, 255, 0.9)";
    canvasCtx.shadowColor = activeColor;
    canvasCtx.shadowBlur = octaveGlowTime > 0 ? 30 : 15;
    canvasCtx.beginPath();
    canvasCtx.moveTo(0, currentStringY);

    if (vibrateTime > 0) {
        const amplitude = vibrateTime * 3;
        const midX = currentHandX / 2;
        canvasCtx.quadraticCurveTo(midX, currentStringY + (Math.random() > 0.5 ? amplitude : -amplitude), currentHandX, currentStringY);
        vibrateTime--;
    } else {
        canvasCtx.lineTo(currentHandX, currentStringY);
    }
    canvasCtx.stroke();
    canvasCtx.shadowBlur = 0;

    if (octaveGlowTime > 0) octaveGlowTime--;

    // --- 4. Animate Flying Notes (Un-mirrored) ---
    for (let i = flyingNotes.length - 1; i >= 0; i--) {
        let note = flyingNotes[i];
        note.x += note.vx;
        note.y += note.vy;
        note.alpha -= 0.015;

        canvasCtx.save();
        canvasCtx.translate(note.x, note.y);
        canvasCtx.scale(-1, 1);

        canvasCtx.globalAlpha = note.alpha;
        canvasCtx.font = "bold 60px Arial";
        canvasCtx.textAlign = "center";
        canvasCtx.fillStyle = note.color;
        canvasCtx.strokeStyle = "white";
        canvasCtx.lineWidth = 2;

        canvasCtx.strokeText(note.text, 0, 0);
        canvasCtx.fillText(note.text, 0, 0);
        canvasCtx.restore();

        if (note.alpha <= 0) {
            flyingNotes.splice(i, 1);
        }
    }

    canvasCtx.restore();
}

const hands = new Hands({locateFile: (file) => {
    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
}});
hands.setOptions({
    maxNumHands: 2,
    modelComplexity: 1,
    minDetectionConfidence: 0.6,
    minTrackingConfidence: 0.6
});
hands.onResults(onResults);

const camera = new Camera(videoElement, {
    onFrame: async () => {
        await hands.send({image: videoElement});
    },
    width: 1280,
    height: 720
});

document.getElementById('startBtn').addEventListener('click', async () => {
    initAudio();
    await Tone.start();
    camera.start();
    document.getElementById('startBtn').style.display = 'none';
    statusText.innerText = "Loading AR... Stand back so both hands are visible.";
});
