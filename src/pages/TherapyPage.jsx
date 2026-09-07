import { useState, useRef, useEffect } from 'react';

const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const FACE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm';

const HAND_SKELETON = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
  [5, 9], [9, 13], [13, 17],
];

function TherapyPage() {
  const [mode, setMode] = useState('hand');
  const [running, setRunning] = useState(false);
  const [rightReps, setRightReps] = useState(0);
  const [leftReps, setLeftReps] = useState(0);
  const [currentHand, setCurrentHand] = useState('right');
  const [symmetry, setSymmetry] = useState(100);
  const [smile, setSmile] = useState(0);
  const [calibMessage, setCalibMessage] = useState(null);
  const [switchMessage, setSwitchMessage] = useState(null);
  const [camError, setCamError] = useState(null);
  const [modelError, setModelError] = useState(null);
  const [modelLoading, setModelLoading] = useState(true);
  const [gpuFallback, setGpuFallback] = useState(false);
  const [modeSwitchWarning, setModeSwitchWarning] = useState(false);
  const [completionSaveConfirm, setCompletionSaveConfirm] = useState(false);

  const calibratedRef = useRef(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const frameRef = useRef(null);
  const handStateRef = useRef(null);
  const repsRef = useRef({ right: 0, left: 0 });
  const currentHandRef = useRef('right');
  const lastVideoTimeRef = useRef(null);
  const symmetryHistoryRef = useRef([]);
  const smileHistoryRef = useRef([]);
  const maxDistRef = useRef(0);
  const minDistRef = useRef(Infinity);
  const repOpenTimeRef = useRef(null);
  const lastCalibCategoryRef = useRef(null);

  useEffect(() => { currentHandRef.current = currentHand; }, [currentHand]);

  // Load models on mount and when mode changes
  useEffect(() => {
    let cancelled = false;
     // eslint-disable-next-line react-hooks/set-state-in-effect
    setModelLoading(true);
    async function loadModels() {
      try {
        const { HandLandmarker, FaceLandmarker, FilesetResolver } = await import(
          '@mediapipe/tasks-vision'
        );
        if (cancelled) return;
        const fileset = await FilesetResolver.forVisionTasks(WASM_URL);
        if (mode === 'hand') {
          landmarkerRef.current = await HandLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: 'GPU' },
            runningMode: 'VIDEO', numHands: 1,
          });
          setGpuFallback(landmarkerRef.current._delegate !== 'GPU');
        } else {
          landmarkerRef.current = await FaceLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'GPU' },
            runningMode: 'VIDEO', numFaces: 1,
          });
          setGpuFallback(landmarkerRef.current._delegate !== 'GPU');
        }
      } catch (err) {
        console.error('Failed to load model:', err);
        if (!cancelled) {
          setModelError('Failed to load AI model. Please refresh the page.');
        }
      } finally {
        if (!cancelled) setModelLoading(false);
      }
    }
    loadModels();
    return () => {
      cancelled = true;
      landmarkerRef.current?.close();
    };
  }, [mode]);

  // Stop camera on unmount
  useEffect(() => {
    return () => {
      if (running) stopCamera();
    };
  }, [running]);
   
  useEffect(() => {
    if (running) {
      frameRef.current = requestAnimationFrame(detectFrame);
   /* eslint-disable react-hooks/exhaustive-deps */
    }
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [running, mode]);
   /* eslint-enable react-hooks/exhaustive-deps */

  async function startCamera() {
    setCamError(null);
    calibratedRef.current = false;
    setCalibMessage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });
      videoRef.current.srcObject = stream;
      await videoRef.current.play().catch((playErr) => {
        console.error('Video play failed:', playErr);
        throw new DOMException('autoplay denied', 'NotAllowedError');
      });
      setRunning(true);
    } catch (err) {
      if (err.name === 'NotAllowedError') {
        setCamError('Camera access was denied. Please allow camera permissions in your browser and try again.');
      } else if (err.name === 'NotFoundError') {
        setCamError('No camera found on this device.');
      } else if (err.name === 'AbortError') {
        setCamError('Camera access was cancelled. Please try again.');
      } else {
        setCamError('Could not access camera. Please allow permissions and try again.');
      }
    }
  }

  function stopCamera() {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    const stream = videoRef.current?.srcObject;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setRunning(false);
  }

  function saveSession() {
    const session = { date: new Date().toISOString(), mode };
    if (mode === 'hand') {
      session.rightReps = repsRef.current.right;
      session.leftReps = repsRef.current.left;
    } else {
      session.symmetryScore = symmetry;
      session.smileScore = smile;
    }
    try {
      const existing = JSON.parse(localStorage.getItem('theratrac_sessions') || '[]');
      existing.push(session);
      localStorage.setItem('theratrac_sessions', JSON.stringify(existing));
    } catch (e) {
      console.error('Failed to save session to localStorage:', e);
      setCamError('Could not save session. Check browser storage settings.');
    }
  }

  function drawHandSkeleton(ctx, landmarks, w, h) {
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const [a, b] of HAND_SKELETON) {
      const p1 = landmarks[a], p2 = landmarks[b];
      ctx.beginPath();
      ctx.moveTo(p1.x * w, p1.y * h);
      ctx.lineTo(p2.x * w, p2.y * h);
      ctx.stroke();
    }
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    for (const lm of landmarks) {
      const x = lm.x * w, y = lm.y * h;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
    }
  }

  function detectFrame() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;


     // Performance: only detect and draw on new video frames
    if (lastVideoTimeRef.current !== video.currentTime) {
      lastVideoTimeRef.current = video.currentTime;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');

      if (mode === 'hand' && landmarkerRef.current) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const result = landmarkerRef.current.detectForVideo(video, Date.now());
        if (result.landmarks.length > 0) {
          const landmarks = result.landmarks[0];
          drawHandSkeleton(ctx, landmarks, canvas.width, canvas.height);

        // One-time calibration — collect per-user baselines
        if (!calibratedRef.current) {
          const wrist = landmarks[0];
          let currentMax = 0, currentMin = Infinity;
          for (let i = 0; i < landmarks.length; i++) {
            const dx = landmarks[i].x - wrist.x;
            const dy = landmarks[i].y - wrist.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d > currentMax) currentMax = d;
            if (d < currentMin) currentMin = d;
          }
          if (currentMax > maxDistRef.current) maxDistRef.current = currentMax;
          if (currentMin < minDistRef.current) minDistRef.current = currentMin;

          const handSize = maxDistRef.current;
          const category = handSize < 0.08 ? 'close' : handSize > 0.55 ? 'far' : 'ok';
          if (category !== lastCalibCategoryRef.current) {
            lastCalibCategoryRef.current = category;
            if (category === 'close') {
              setCalibMessage('Move hand closer to camera');
            } else if (category === 'far') {
              setCalibMessage('Move hand farther from camera');
            } else {
              calibratedRef.current = true;
              setCalibMessage('Calibrated! Ready to count reps');
              setTimeout(() => setCalibMessage(null), 1500);
            }
          }

          // Rep counting
          if (calibratedRef.current) {
            // Exclude thumb (index 4) — it opposes and stays far from wrist
            const fingertips = [8, 12, 16, 20];
            const wrist = landmarks[0];
            let avg = 0;
            for (const i of fingertips) {
              const dx = landmarks[i].x - wrist.x;
              const dy = landmarks[i].y - wrist.y;
              avg += Math.sqrt(dx * dx + dy * dy);
            }
            avg /= fingertips.length;

            // Dynamic thresholds from calibration baselines
            const openThreshold = maxDistRef.current * 0.7;
            const closeThreshold = minDistRef.current * 1.3;

            const prev = handStateRef.current;
            const active = currentHandRef.current;
            if (avg > openThreshold) {
              if (prev === 'closed') {
                repOpenTimeRef.current = Date.now();
                handStateRef.current = 'open';
              } else if (repOpenTimeRef.current && Date.now() - repOpenTimeRef.current >= 300) {
                repsRef.current[active] += 1;
                if (active === 'right') {
                  setRightReps(repsRef.current.right);
                } else {
                  setLeftReps(repsRef.current.left);
                }
                if (repsRef.current[active] >= 10) {
                  if (active === 'right') {
                    currentHandRef.current = 'left';
                    setCurrentHand('left');
                    setSwitchMessage('Switching to LEFT hand...');
                    // Reset calibration for new hand
                    calibratedRef.current = false;
                    maxDistRef.current = 0;
                    minDistRef.current = Infinity;
                    lastCalibCategoryRef.current = null;
                  } else {
                    setSwitchMessage('Great job! Both hands complete!');
                  }
                  setTimeout(() => setSwitchMessage(null), 3000);
                  repOpenTimeRef.current = null;
                  handStateRef.current = 'closed';
                } else {
                  repOpenTimeRef.current = null;
                  handStateRef.current = 'open';
                }
              }
            } else if (avg < closeThreshold) {
               repOpenTimeRef.current = null;
               handStateRef.current = 'closed';
            }
          }
        }
        } else {
         console.warn('No hands detected');
      }
    } else if (mode === 'face' && landmarkerRef.current) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const result = landmarkerRef.current.detectForVideo(video, Date.now());
      if (result.landmarks.length > 0) {
        const lm = result.landmarks[0];
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        for (const p of lm) {
          ctx.beginPath();
          ctx.arc(p.x * canvas.width, p.y * canvas.height, 3, 0, 2 * Math.PI);
          ctx.fill();
          ctx.stroke();
        }
        // Symmetry: horizontal eye open ratio comparison
        const leftUpper = lm[159], leftLower = lm[145];
        const rightUpper = lm[386], rightLower = lm[374];
        if (leftUpper && leftLower && rightUpper && rightLower) {
          const leftEyeOpen = (leftUpper.y - leftLower.y) * 100;
          const rightEyeOpen = (rightUpper.y - rightLower.y) * 100;
          let rawSym = 100 - Math.abs(leftEyeOpen - rightEyeOpen) * 5;
          rawSym = Math.max(0, Math.min(100, Math.round(rawSym)));
          symmetryHistoryRef.current.push(rawSym);
          if (symmetryHistoryRef.current.length > 10) symmetryHistoryRef.current.shift();
          const avgSym = Math.round(symmetryHistoryRef.current.reduce((a, b) => a + b, 0) / symmetryHistoryRef.current.length);
          if (Math.abs(avgSym - symmetry) >= 1) setSymmetry(avgSym);

          // Smile: vertical mouth opening
          const upperLip = lm[13], lowerLip = lm[14];
          if (upperLip && lowerLip) {
            let rawSmile = (upperLip.y - lowerLip.y) / 0.15 * 100;
            rawSmile = Math.max(0, Math.min(100, Math.round(rawSmile)));
            smileHistoryRef.current.push(rawSmile);
            if (smileHistoryRef.current.length > 10) smileHistoryRef.current.shift();
            const avgSmile = Math.round(smileHistoryRef.current.reduce((a, b) => a + b, 0) / smileHistoryRef.current.length);
            if (Math.abs(avgSmile - smile) >= 1) setSmile(avgSmile);
          }
        }
      }
     } else {
      console.warn('No face detected');

      }
    if (running) {
      frameRef.current = requestAnimationFrame(detectFrame);
     }
    }
  }

  function toggleSession() {
    if (running) {
      saveSession();
      stopCamera();
    } else {
      setSwitchMessage(null);
      setRightReps(0);
      setLeftReps(0);
      setSymmetry(100);
      setSmile(0);
      setCurrentHand('right');
      handStateRef.current = null;
      repsRef.current = { right: 0, left: 0 };
      calibratedRef.current = false;
      setCalibMessage(null);
      startCamera();
    }
  }

  function switchMode(next) {
    if (next === mode) return;
    if (running) {
      setModeSwitchWarning(true);
      return;
    }
    setModeSwitchWarning(false);
    setMode(next);
    setRightReps(0);
    setLeftReps(0);
    setSymmetry(100);
    setSmile(0);
    setCurrentHand('right');
    handStateRef.current = null;
    repsRef.current = { right: 0, left: 0 };
    calibratedRef.current = false;
    setCalibMessage(null);
    setSwitchMessage(null);
  }

  return (
    <div className="h-screen bg-black flex flex-col overflow-hidden">
      {/* Top bar */}
      <div className="bg-slate-800 text-white flex-shrink-0">
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="text-2xl font-bold">Therapy Session</h1>
          <div className="flex gap-3">
            <button
              onClick={() => switchMode('hand')}
              className={`px-5 py-2 rounded-lg font-medium text-lg ${
                mode === 'hand'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-600 text-slate-200 hover:bg-slate-500'
              }`}
            >
              Hand
            </button>
            <button
              onClick={() => switchMode('face')}
              className={`px-5 py-2 rounded-lg font-medium text-lg ${
                mode === 'face'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-600 text-slate-200 hover:bg-slate-500'
              }`}
            >
              Face
            </button>
          </div>
        </div>
        {modeSwitchWarning && (
          <div className="bg-yellow-500/90 text-white text-center px-4 py-3 mx-4 mb-3 rounded-lg">
            <p className="text-base font-medium">Switching modes will stop the current session. Continue?</p>
            <div className="flex gap-3 justify-center mt-2">
              <button
                onClick={() => { setModeSwitchWarning(false); switchMode(mode === 'hand' ? 'face' : 'hand'); }}
                className="bg-white text-slate-800 px-4 py-1 rounded-md font-semibold text-sm hover:bg-slate-100"
              >
                Continue
              </button>
              <button
                onClick={() => setModeSwitchWarning(false)}
                className="bg-slate-700 text-white px-4 py-1 rounded-md font-semibold text-sm hover:bg-slate-600"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
        {mode === 'hand' && (
          <div className={
            !running
              ? 'border-4 border-cyan-400 rounded-lg mx-4 mb-3 px-4 py-2'
              : 'border-4 border-transparent rounded-lg mx-4 mb-3 px-4 py-2'
          }>
            {running ? (
              <div className="flex items-center justify-center gap-2">
                <span className="w-2.5 h-2.5 bg-green-400 rounded-full"></span>
                <p className="text-green-300 text-center text-base">Tracking Active</p>
              </div>
            ) : (
              <>
                <p className="text-blue-300 text-center text-base">
                  Keep hand 2 feet away from camera
                </p>
                <p className="text-blue-300 text-center text-base">
                  Do 10 reps then switch hands. Start RIGHT hand
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Camera area */}
      <div className="flex-1 flex items-center justify-center min-h-0">
        <div
          className="relative"
          style={{ width: '100%', maxWidth: 640, aspectRatio: '4/3' }}
        >
          {modelLoading && !running && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 z-10">
              <div className="w-8 h-8 border-4 border-slate-500 border-t-slate-300 rounded-full animate-spin mb-3"></div>
              <p className="text-lg">Loading AI model...</p>
            </div>
          )}
          {!modelLoading && !running && (
            <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-xl z-10">
              Click Start Session to begin
            </div>
          )}
          <video
            ref={videoRef}
            className={`w-full h-full ${running ? '' : 'hidden'}`}
            style={{ transform: 'scaleX(-1)', filter: 'brightness(0.85)' }}
            playsInline
          />
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 w-full h-full ${running ? '' : 'hidden'}`}
            style={{ transform: 'scaleX(-1)' }}
          />

          {/* Tracking indicator */}
          {running && mode === 'hand' && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
              <div className="bg-black/60 text-white text-lg font-semibold px-4 py-2 rounded-lg">
                Currently tracking: {currentHand === 'right' ? 'RIGHT' : 'LEFT'} hand
              </div>
            </div>
          )}

          {/* Calibration message */}
          {running && mode === 'hand' && !calibratedRef.current && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="bg-black/70 text-white text-2xl font-semibold px-6 py-4 rounded-lg text-center">
                {calibMessage || 'Show your hand to the camera'}
              </div>
            </div>
          )}

          {/* Switch / completion message */}
          {switchMessage && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="bg-black/70 text-white text-2xl font-bold px-6 py-4 rounded-lg text-center">
                {switchMessage}
              </div>
            </div>
          )}

          {/* Both hands complete */}
          {running && mode === 'hand' && rightReps >= 10 && leftReps >= 10 && !switchMessage && !completionSaveConfirm && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
              <div className="bg-teal-500/90 text-white text-2xl font-bold px-6 py-4 rounded-lg text-center mb-4">
                Great job! Both hands complete!
              </div>
              <button
                onClick={() => {
                  saveSession();
                  setCompletionSaveConfirm(true);
                  setTimeout(() => {
                    setCompletionSaveConfirm(false);
                    toggleSession();
                  }, 2000);
                }}
                className="bg-white text-teal-700 font-bold text-lg px-6 py-2 rounded-lg hover:bg-teal-50"
              >
                {completionSaveConfirm ? 'Session saved!' : 'Save & Restart'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom controls bar */}
      <div className="bg-slate-800 text-white flex-shrink-0 z-20">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex-1">
            {mode === 'hand' ? (
              <p>
                Right:{' '}
                <span className={
                  `font-bold ${currentHand === 'right' ? 'text-teal-400' : 'text-slate-400'} text-2xl`
                }>
                  {rightReps}
                </span>
                {' | '}
                Left:{' '}
                <span className={
                  `font-bold ${currentHand === 'left' ? 'text-teal-400' : 'text-slate-400'} text-2xl`
                }>
                  {leftReps}
                </span>
              </p>
            ) : (
              <p>
                Symmetry:{' '}
                <span className="font-bold text-teal-400 text-2xl">{symmetry}%</span>
                {' | '}
                Smile:{' '}
                <span className="font-bold text-teal-400 text-2xl">{smile}%</span>
              </p>
            )}
          </div>
          <button
            onClick={toggleSession}
            className={
              `rounded-xl px-6 min-h-[48px] font-semibold text-xl text-white ${
                running ? 'bg-red-500' : 'bg-blue-600'
              }`
            }
          >
            {running ? 'Stop Session' : 'Start Session'}
          </button>
        </div>
        {modelError && (
          <>
            {gpuFallback && (
              <p className="text-amber-300 text-center text-sm pb-1">Running on CPU — performance may be reduced</p>
            )}
            <p className="text-red-400 text-center text-base pb-2">{modelError}</p>
          </>
        )}
        {camError && (
          <p className="text-red-400 text-center text-base pb-2">{camError}</p>
        )}
      </div>
    </div>
  );
}

export default TherapyPage;
