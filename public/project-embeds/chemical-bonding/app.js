import { HandLandmarker, FilesetResolver } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0";

const video = document.getElementById("webcam");
const canvasElement = document.getElementById("output_canvas");
const canvasCtx = canvasElement.getContext("2d");

// LJ graph canvas
const graphCanvas = document.getElementById("lj_graph");
const graphCtx = graphCanvas ? graphCanvas.getContext("2d") : null;

const distVal = document.getElementById("dist-val");
const energyVal = document.getElementById("energy-val");
const sigmaVal = document.getElementById("sigma-val");
const statusText = document.getElementById("status-text");

const leftAtomSelect = document.getElementById("left-atom");
const rightAtomSelect = document.getElementById("right-atom");


// atom sizes
const atomicData = {
    H:  { radius: 120, en: 2.20 },
    O:  { radius: 152, en: 3.44 },
    Na: { radius: 227, en: 0.93 },
    Cl: { radius: 175, en: 3.16 }
};

function generateLJParams({ radius, en }) {
    const sigma = radius / 1000;
    const epsilon = 0.2 + 1.5 * (radius / 250) * (1 - en / 4);
    return { sigma, epsilon };
}

function generateAudioParams({ epsilon }) {
    return { baseFreq: 150 + epsilon * 400 };
}

function generateColor(en) {
    const hue = (1 - en / 4) * 240;
    return {
        color1: `hsl(${hue}, 80%, 30%)`,
        color2: `hsl(${hue}, 80%, 70%)`
    };
}

function createAtomProfile(symbol, data) {
    const lj = generateLJParams(data);

    return {
        name: symbol,
        ...lj,
        ...generateAudioParams(lj),
        ...generateColor(data.en),
        en: data.en
    };
}

const atomProfiles = Object.fromEntries(
    Object.entries(atomicData).map(([s, d]) => [s, createAtomProfile(s, d)])
);

// AUDIO

let audioCtx, oscillator, modOscillator, modGain, gainNode, distortionNode, panner;

function initAudio() {
    audioCtx = new AudioContext();

    oscillator = audioCtx.createOscillator();
    modOscillator = audioCtx.createOscillator();
    modGain = audioCtx.createGain();
    panner = audioCtx.createStereoPanner();
    distortionNode = audioCtx.createWaveShaper();
    gainNode = audioCtx.createGain();

    gainNode.gain.value = 0;

    modOscillator.connect(modGain);
    modGain.connect(oscillator.frequency);

    oscillator.connect(distortionNode);
    distortionNode.connect(panner);
    panner.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    modOscillator.start();
}

function makeDistortionCurve(amount) {
    const n = 44100;
    const curve = new Float32Array(n);

    for (let i = 0; i < n; i++) {
        let x = i * 2 / n - 1;
        curve[i] = (3 + amount) * x / (Math.PI + amount * Math.abs(x));
    }

    return curve;
}

// LJ physics

function lennardJones(r, epsilon) {

    if (r < 0.01) r = 0.01;

    const sr6 = Math.pow(1 / r, 6);
    const sr12 = sr6 * sr6;

    return {
        V: 4 * epsilon * (sr12 - sr6),
        F: 24 * epsilon * (2 * sr12 - sr6) / r
    };
}

// dropdown options to select actoms

function populateDropdowns() {

    for (const [sym, data] of Object.entries(atomProfiles)) {

        const optionHTML =
            `<option value="${sym}">${data.name} (${sym})</option>`;

        leftAtomSelect.insertAdjacentHTML("beforeend", optionHTML);
        rightAtomSelect.insertAdjacentHTML("beforeend", optionHTML);
    }

}

populateDropdowns();

// atom designs

function drawAtom(x, y, profile, symbol) {

    const r = profile.sigma * 150;

    const gradient = canvasCtx.createRadialGradient(
        x, y, r * 0.2,
        x, y, r
    );

    gradient.addColorStop(0, profile.color1);
    gradient.addColorStop(1, profile.color2);

    canvasCtx.beginPath();
    canvasCtx.arc(x, y, r, 0, Math.PI * 2);
    canvasCtx.fillStyle = gradient;
    canvasCtx.fill();

    canvasCtx.save();
    canvasCtx.translate(x, y);
    canvasCtx.scale(-1, 1);          
    canvasCtx.fillStyle = "#fff";
    canvasCtx.textAlign = "center";
    canvasCtx.textBaseline = "middle";
    canvasCtx.font = `${r * 0.8}px sans-serif`;
    canvasCtx.fillText(symbol, 0, 0); 
    canvasCtx.restore();

}

// field line

function drawInteractionField(x1, y1, x2, y2, F, r) {

    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;

    const dx = x2 - x1;
    const dy = y2 - y1;

    const dist = Math.sqrt(dx * dx + dy * dy);

    const nx = dx / dist;
    const ny = dy / dist;

    const strength = Math.min(1, Math.abs(F) * 0.02);

    canvasCtx.lineWidth = 4 + strength * 12;

    if (F < 0) {

        // attraction (bond ribbon)

        const gradient =
            canvasCtx.createLinearGradient(
                x1,
                y1,
                x2,
                y2
            );

        gradient.addColorStop(0, "#00ffcc");
        gradient.addColorStop(1, "#0088ff");

        canvasCtx.strokeStyle = gradient;

        canvasCtx.beginPath();
        canvasCtx.moveTo(x1, y1);
        canvasCtx.lineTo(x2, y2);
        canvasCtx.stroke();

    } else {

        // repulsion (shock barrier)

        const push = 30 + strength * 80;

        const rx = midX - nx * push;
        const ry = midY - ny * push;

        const lx = midX + nx * push;
        const ly = midY + ny * push;

        canvasCtx.strokeStyle =
            `rgba(255,80,80,${0.3 + strength})`;

        canvasCtx.lineWidth = 6 + strength * 20;

        canvasCtx.beginPath();
        canvasCtx.moveTo(rx, ry);
        canvasCtx.lineTo(lx, ly);
        canvasCtx.stroke();

    }


    // equilibrium ring

    if (Math.abs(F) < 0.05) {

        canvasCtx.beginPath();

        canvasCtx.arc(
            midX,
            midY,
            20,
            0,
            Math.PI * 2
        );

        canvasCtx.strokeStyle = "#00ff88";
        canvasCtx.lineWidth = 3;
        canvasCtx.stroke();

    }

}

// LJ graph

function drawLJGraph(currentR, epsilon) {

    if (!graphCtx) return;

    graphCtx.clearRect(
        0,
        0,
        graphCanvas.width,
        graphCanvas.height
    );

    graphCtx.beginPath();

    for (let i = 0; i < graphCanvas.width; i++) {

        const r =
            (i / graphCanvas.width) * 3 + 0.5;

        const { V } =
            lennardJones(r, epsilon);

        const y =
            graphCanvas.height / 2 - V * 50;

        if (i === 0)
            graphCtx.moveTo(i, y);
        else
            graphCtx.lineTo(i, y);

    }

    graphCtx.strokeStyle = "#00ffcc";
    graphCtx.stroke();

    const { V } =
        lennardJones(currentR, epsilon);

    const x =
        (currentR - 0.5) / 3 *
        graphCanvas.width;

    const y =
        graphCanvas.height / 2 - V * 50;

    graphCtx.beginPath();

    graphCtx.arc(
        x,
        y,
        5,
        0,
        Math.PI * 2
    );

    graphCtx.fillStyle = "#ff0055";
    graphCtx.fill();

}

// =====================
// MEDIAPIPE
// =====================
let handLandmarker;

async function initMediaPipe() {

    const vision =
        await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );

    handLandmarker =
        await HandLandmarker.createFromOptions(
            vision,
            {
                baseOptions: {
                    modelAssetPath:
                        "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
                },

                runningMode: "VIDEO",

                numHands: 2
            }
        );

}

// =====================
// MAIN LOOP
// =====================
function predictWebcam() {

    canvasElement.width = video.videoWidth;
    canvasElement.height = video.videoHeight;

    const results =
        handLandmarker.detectForVideo(
            video,
            performance.now()
        );

    canvasCtx.clearRect(
        0,
        0,
        canvasElement.width,
        canvasElement.height
    );

    if (
        results.landmarks &&
        results.landmarks.length === 2
    ) {

        statusText.innerText =
            "Tracking two atoms";

        const A =
            results.landmarks[0][8];

        const B =
            results.landmarks[1][8];

        const x1 =
            A.x * canvasElement.width;

        const y1 =
            A.y * canvasElement.height;

        const x2 =
            B.x * canvasElement.width;

        const y2 =
            B.y * canvasElement.height;

        const leftProfile =
            atomProfiles[leftAtomSelect.value];

        const rightProfile =
            atomProfiles[rightAtomSelect.value];

        drawAtom(
            x1,
            y1,
            leftProfile,
            leftAtomSelect.value
        );

        drawAtom(
            x2,
            y2,
            rightProfile,
            rightAtomSelect.value
        );

        const dx =
            (x1 - x2) /
            canvasElement.width;

        const dy =
            (y1 - y2) /
            canvasElement.height;

        let rawR =
            Math.sqrt(dx * dx + dy * dy)
            + 0.0001;

        const sigma =
            (leftProfile.sigma +
                rightProfile.sigma) / 2;

        const epsilon =
            Math.sqrt(
                leftProfile.epsilon *
                rightProfile.epsilon
            );

        const r =
            rawR / sigma;

        const { V, F } =
            lennardJones(r, epsilon);

        sigmaVal.innerText =
            sigma.toFixed(3);

        const forceMag =
            Math.min(
                1,
                Math.abs(F) * 0.02
            );

        panner.pan.setTargetAtTime(
            F * 0.05,
            audioCtx.currentTime,
            0.05
        );

        modOscillator.frequency.setTargetAtTime(
            10 + Math.abs(F) * 80,
            audioCtx.currentTime,
            0.05
        );

        modGain.gain.setTargetAtTime(
            F * 15,
            audioCtx.currentTime,
            0.05
        );

        oscillator.frequency.setTargetAtTime(
            (leftProfile.baseFreq +
                rightProfile.baseFreq) / 2
            + V * 120
            + F * 20,
            audioCtx.currentTime,
            0.05
        );

        gainNode.gain.setTargetAtTime(
            0.08 +
            forceMag * 0.5,
            audioCtx.currentTime,
            0.05
        );

        distortionNode.curve =
            makeDistortionCurve(
                F > 0
                    ? forceMag * 300
                    : 0
            );

        drawInteractionField(x1, y1, x2, y2, F, r);

        drawLJGraph(r, epsilon);

        distVal.innerText =
            r.toFixed(2);

        energyVal.innerText =
            V.toFixed(2);

    }

    else {

        statusText.innerText =
            "Waiting for two hands...";

    }

    requestAnimationFrame(
        predictWebcam
    );

}

// =====================
// START BUTTON
// =====================
document
.getElementById("start-btn")
.addEventListener(
    "click",
    async () => {

        initAudio();

        await initMediaPipe();

        navigator
        .mediaDevices
        .getUserMedia({
            video: true
        })

        .then(stream => {

            video.srcObject =
                stream;

            video.addEventListener(
                "loadeddata",
                predictWebcam
            );

        });

    }
);