// TF.js + MoveNet running entirely inside a WebView.
// Camera is accessed via getUserMedia (browser API — no native deps).
// Keypoints are sent back to React Native via window.ReactNativeWebView.postMessage.
export const MOVENET_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; background: #000; overflow: hidden; }
    #container { position: relative; width: 100vw; height: 100vh; }
    video {
      position: absolute; width: 100%; height: 100%;
      object-fit: cover;
    }
    canvas {
      position: absolute; width: 100%; height: 100%;
    }
    #msg {
      position: absolute; bottom: 16px; left: 50%; transform: translateX(-50%);
      color: #fff; font-size: 13px; font-family: sans-serif;
      background: rgba(0,0,0,0.6); padding: 4px 14px;
      border-radius: 999px; white-space: nowrap;
    }
  </style>
</head>
<body>
<div id="container">
  <video id="v" autoplay playsinline muted></video>
  <canvas id="c"></canvas>
  <div id="msg">Loading TF.js...</div>
</div>
<script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.21.0/dist/tf.min.js"><\/script>
<script src="https://cdn.jsdelivr.net/npm/@tensorflow-models/pose-detection@2.1.3/dist/pose-detection.min.js"><\/script>
<script>
  const video = document.getElementById('v');
  const canvas = document.getElementById('c');
  const msg = document.getElementById('msg');
  const ctx = canvas.getContext('2d');
  let detector = null;
  let running = false;

  const CONNECTIONS = [
    ['left_shoulder','right_shoulder'],
    ['left_shoulder','left_elbow'],['right_shoulder','right_elbow'],
    ['left_elbow','left_wrist'],['right_elbow','right_wrist'],
    ['left_shoulder','left_hip'],['right_shoulder','right_hip'],
    ['left_hip','right_hip'],
    ['left_hip','left_knee'],['right_hip','right_knee'],
    ['left_knee','left_ankle'],['right_knee','right_ankle']
  ];

  function getKP(kps, name) { return kps.find(k => k.name === name); }

  function drawSkeleton(kps, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    for (const [a, b] of CONNECTIONS) {
      const A = getKP(kps, a), B = getKP(kps, b);
      if (A && B && (A.score||0) > 0.3 && (B.score||0) > 0.3) {
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      }
    }
    for (const kp of kps) {
      if ((kp.score||0) > 0.3) {
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(kp.x, kp.y, 5, 0, 2*Math.PI); ctx.fill();
      }
    }
  }

  function post(data) {
    try { window.ReactNativeWebView.postMessage(JSON.stringify(data)); } catch(e) {}
  }

  async function loop() {
    if (!running || !detector || video.readyState < 2) {
      requestAnimationFrame(loop); return;
    }
    try {
      const poses = await detector.estimatePoses(video);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (poses.length > 0) {
        const kps = poses[0].keypoints;
        const scores = kps.map(k => k.score||0);
        const minScore = Math.min(...scores);
        const avgScore = scores.reduce((a,b)=>a+b,0)/scores.length;
        const quality = minScore < 0.3 ? 'LOST' : avgScore < 0.6 ? 'PARTIAL' : 'GOOD';
        const color = quality==='GOOD' ? '#69F0AE' : quality==='PARTIAL' ? '#FFD740' : '#FF5252';

        drawSkeleton(kps, color);

        post({
          type: 'KEYPOINTS',
          quality,
          keypoints: kps.map(k => ({
            name: k.name,
            x: k.x / canvas.width,
            y: k.y / canvas.height,
            score: k.score || 0
          }))
        });
      } else {
        post({ type: 'KEYPOINTS', quality: 'LOST', keypoints: [] });
      }
    } catch(e) { console.warn(e); }
    requestAnimationFrame(loop);
  }

  async function init() {
    try {
      msg.textContent = 'Starting camera...';
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
      video.srcObject = stream;
      await new Promise(r => { video.onloadedmetadata = r; });
      video.play();

      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      msg.textContent = 'Loading MoveNet...';
      await tf.ready();
      detector = await poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        { modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
      );
      running = true;
      msg.textContent = 'Ready';
      setTimeout(() => { msg.style.display = 'none'; }, 2000);
      post({ type: 'READY' });
      loop();
    } catch(e) {
      const m = e && e.message ? e.message : String(e);
      msg.textContent = 'Error: ' + m;
      post({ type: 'ERROR', message: m });
    }
  }

  init();
<\/script>
</body>
</html>`;
