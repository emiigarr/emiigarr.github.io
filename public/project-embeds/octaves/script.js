const videoElement = document.getElementById('webcam');
const canvasElement = document.getElementById('output_canvas');
const canvasCtx = canvasElement.getContext('2d');
const statusText = document.getElementById('status');

let audioCtx;
let baseFrequency = 261.63; 

let activeRatio = 1.0; 
let activeColor = "#ff0000"; 
let activeNoteName = "Do";   

let vibrateTime = 0;     
let prevPluckY = null; 

// Track string vertical position
let currentStringY = 0;

let flyingNotes = [];

const magicRatios = [
    { ratio: 1.0, fraction: "1/1", note: "Do", color: "#ff3333" },
    { ratio: 0.8889, fraction: "8/9", note: "Re", color: "#ff9933" },
    { ratio: 0.8, fraction: "4/5", note: "Mi", color: "#ffff66" },
    { ratio: 0.75, fraction: "3/4", note: "Fa", color: "#66ff66" },
    { ratio: 0.6667, fraction: "2/3", note: "Sol", color: "#33ccff" },
    { ratio: 0.6, fraction: "3/5", note: "La", color: "#9966ff" },
    { ratio: 0.5333, fraction: "8/15", note: "Ti", color: "#ff66ff" },
    { ratio: 0.5, fraction: "1/2", note: "Do", color: "#ff007f" }
];

function resizeCanvas() {
    canvasElement.width = window.innerWidth;
    canvasElement.height = window.innerHeight;
    currentStringY = canvasElement.height / 2; // Default to middle
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

function playNote(ratio) {
    if (!audioCtx) return;
    const frequency = baseFrequency / ratio;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(1.0, audioCtx.currentTime + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.5);
    
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 1.5);
    vibrateTime = 20; 
}

function getDistance(p1, p2) {
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

function getSnappedRatio(rawX) {
    let closest = 1.0;
    let closestName = "1/1 - Do";
    let closestColor = "#ff3333";
    let closestNote = "Do";
    let minDiff = 1.0;
    let lengthRatio = Math.max(0.1, Math.min(1.0, rawX));

    for (let magic of magicRatios) {
        let diff = Math.abs(lengthRatio - magic.ratio);
        if (diff < 0.04) { 
            minDiff = diff;
            closest = magic.ratio;
            closestName = `${magic.fraction} - ${magic.note}`;
            closestColor = magic.color;
            closestNote = magic.note;
        }
    }

    if (minDiff < 0.04) {
        return { ratio: closest, name: closestName, color: closestColor, note: closestNote, snapped: true };
    }
    return { ratio: lengthRatio, name: "In-Between Note", color: "#ffffff", note: "~", snapped: false };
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

    // --- 1. Process Fretting Hand (Updates String Height & Length) ---
    if (activeFretHand) {
        const ratioData = getSnappedRatio(activeFretHand[8].x);
        activeRatio = ratioData.ratio;
        activeColor = ratioData.color;
        activeNoteName = ratioData.note;
        
        // Update X position (length)
        currentHandX = totalWidth * activeRatio;
        // Update Y position (vertical height)
        currentStringY = activeFretHand[8].y * canvasElement.height;
        
        label = ratioData.name;

        canvasCtx.beginPath();
        canvasCtx.arc(currentHandX, currentStringY, 20, 0, 2 * Math.PI);
        canvasCtx.fillStyle = ratioData.snapped ? activeColor : "rgba(255, 255, 255, 0.5)";
        canvasCtx.fill();
        canvasCtx.lineWidth = 3;
        canvasCtx.strokeStyle = "white";
        canvasCtx.stroke();
    } else {
        activeRatio = 1.0; 
        activeColor = "#ff3333";
        activeNoteName = "Do";
        currentHandX = totalWidth;
        // String drifts back to center if no hand is fretting
        currentStringY += (canvasElement.height/2 - currentStringY) * 0.1;
    }

    statusText.innerText = `Note: ${label}`;
    statusText.style.color = activeColor;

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
                
                playNote(activeRatio);

                flyingNotes.push({
                    text: activeNoteName,
                    x: pluckX, 
                    y: currentStringY,
                    vx: (Math.random() - 0.5) * 4, 
                    vy: -3 - (Math.random() * 3),  
                    alpha: 1.0,                    
                    color: activeColor             
                });
            }
        }
        prevPluckY = currentPluckY;
    } else {
        prevPluckY = null; 
    }

    // --- 3. Draw the String (Dynamic Height) ---
    canvasCtx.lineWidth = 6;
    
    // Faded part of the string
    canvasCtx.strokeStyle = "rgba(255, 255, 255, 0.2)"; 
    canvasCtx.beginPath();
    canvasCtx.moveTo(currentHandX, currentStringY);
    canvasCtx.lineTo(totalWidth, currentStringY);
    canvasCtx.stroke();

    // Active part of the string
    canvasCtx.strokeStyle = "rgba(255, 255, 255, 0.9)";
    canvasCtx.shadowColor = activeColor; 
    canvasCtx.shadowBlur = 15;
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

    // --- 4. Animate Flying Notes (Un-mirrored) ---
    for (let i = flyingNotes.length - 1; i >= 0; i--) {
        let note = flyingNotes[i];
        note.x += note.vx;
        note.y += note.vy;
        note.alpha -= 0.015; 

        canvasCtx.save();
        // 1. Move origin to where the text should be
        canvasCtx.translate(note.x, note.y);
        // 2. Flip the X scale back to -1 to counteract the CSS flip
        canvasCtx.scale(-1, 1);
        
        canvasCtx.globalAlpha = note.alpha;
        canvasCtx.font = "bold 60px Arial";
        canvasCtx.textAlign = "center";
        canvasCtx.fillStyle = note.color;
        canvasCtx.strokeStyle = "white";
        canvasCtx.lineWidth = 2;
        
        // Draw at 0,0 because we used translate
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

document.getElementById('startBtn').addEventListener('click', () => {
    initAudio(); 
    camera.start(); 
    document.getElementById('startBtn').style.display = 'none';
    statusText.innerText = "Loading AR... Stand back so both hands are visible.";
});