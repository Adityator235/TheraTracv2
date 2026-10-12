import { useState, useRef, useEffect } from 'react';

const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm';

const HAND_SKELETON = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [0, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [0, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  [5, 9],
  [9, 13],
  [13, 17],
];

function TherapyPage() {
  const [running, setRunning] = useState(false);
  const [rightReps, setRightReps] = useState(0);
  const [leftReps, setLeftReps] = useState(0);
  const [currentHand, setCurrentHand] = useState('right');
  const [calibMessage, setCalibMessage] = useState(null);
  const [switchMessage, setSwitchMessage] = useState(null);
  const [camError, setCamError] = useState(null);
  const [modelError, setModelError] = useState(null);
  const [modelLoading, setModelLoading] = useState(true);
  const [gpuFallback, setGpuFallback] = useState(false);
  const [farWarning, setFarWarning] = useState(null);
  const [completionSaveConfirm, setCompletionSaveConfirm] = useState(false);

  const calibratedRef = useRef(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const frameRef = useRef(null);
  const handStateRef = useRef(null);
  const repsRef = useRef({ right: 0, left: 0 });
  const currentHandRef = useRef('right');
  const repOpenTimeRef = useRef(null);
  const calibMinRef = useRef(Infinity);
  const calibMaxRef = useRef(0);
  const calibHistoryRef = useRef([]);
  const restartTimerRef = useRef(null);
  const calibStartTimeRef = useRef(null);
  const calibDistRef = useRef(null);
  const farTimerRef = useRef(null);
  const lastWarnRef = useRef(0);

  // scrollbar color changes to match the border
  useEffect(() => {
    const style = document.createElement('style');
    document.head.appendChild(style);
    let on = true;
    const id = setInterval(() => {
      on = !on;
      style.innerHTML = `::-webkit-scrollbar-thumb {
        background: ${on ? '#14b8a6' : '#0891b2'};
      }`;
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Load hand model on mount
  useEffect(() => {
    let cancelled = false;
    setModelLoading(true);
    async function loadModels() {
      try {
        const { HandLandmarker, FilesetResolver } = await import(
          '@mediapipe/tasks-vision'
        );
        if (cancelled) return;
        const fileset = await FilesetResolver.forVisionTasks(WASM_URL);
        landmarkerRef.current = await HandLandmarker.createFromOptions(
          fileset,
          {
            baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: 'GPU' },
            runningMode: 'VIDEO',
            numHands: 1,
          },
        );
        setGpuFallback(landmarkerRef.current._delegate !== 'GPU');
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
  }, []);

  // Stop camera on unmount
  useEffect(() => {
    return () => {
      if (running) stopCamera();
    };
  }, [running]);

  useEffect(() => {
    if (running) {
      frameRef.current = requestAnimationFrame(detectFrame);
    }
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [running]);

  async function startCamera() {
    setCamError(null);
    calibratedRef.current = false;
    calibStartTimeRef.current = null;
    setCalibMessage('Show your hand');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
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
        setCamError(
          'Camera access was denied. Please allow camera permissions in your browser and try again.',
        );
      } else if (err.name === 'NotFoundError') {
        setCamError('No camera found on this device.');
      } else if (err.name === 'AbortError') {
        setCamError('Camera access was cancelled. Please try again.');
      } else {
        setCamError(
          'Could not access camera. Please allow permissions and try again.',
        );
      }
    }
  }

  function stopCamera() {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    const stream = videoRef.current?.srcObject;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setRunning(false);
  }

  function saveSession() {
    const session = { date: new Date().toISOString(), mode: 'hand' };
    session.rightReps = repsRef.current.right;
    session.leftReps = repsRef.current.left;
    try {
      const existing = JSON.parse(
        localStorage.getItem('theratrac_sessions') || '[]',
      );
      existing.push(session);
      localStorage.setItem('theratrac_sessions', JSON.stringify(existing));
    } catch (e) {
      console.error('Failed to save session to localStorage:', e);
      setCamError('Could not save session. Check browser storage settings.');
    }
  }

  function drawHandSkeleton(ctx, landmarks, videoW, videoH) {
    const video = videoRef.current;
    let scaleX = 1,
      scaleY = 1,
      offsetX = 0,
      offsetY = 0;
    if (video) {
      const containerW = video.parentElement.clientWidth;
      const containerH = video.parentElement.clientHeight;
      const videoAspect = videoW / videoH;
      const containerAspect = containerW / containerH;
      let vW, vH, vL, vT;
      if (containerAspect > videoAspect) {
        vH = containerH;
        vW = vH * videoAspect;
        vL = (containerW - vW) / 2;
        vT = 0;
      } else {
        vW = containerW;
        vH = vW / videoAspect;
        vL = 0;
        vT = (containerH - vH) / 2;
      }
      scaleX = vW / videoW;
      scaleY = vH / videoH;
      offsetX = vL;
      offsetY = vT;
    }
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const [a, b] of HAND_SKELETON) {
      const p1 = landmarks[a],
        p2 = landmarks[b];
      ctx.beginPath();
      ctx.moveTo(p1.x * videoW * scaleX + offsetX, p1.y * videoH * scaleY + offsetY);
      ctx.lineTo(p2.x * videoW * scaleX + offsetX, p2.y * videoH * scaleY + offsetY);
      ctx.stroke();
    }
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    for (const lm of landmarks) {
      const x = lm.x * videoW * scaleX + offsetX,
        y = lm.y * videoH * scaleY + offsetY;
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

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (landmarkerRef.current) {
      const result = landmarkerRef.current.detectForVideo(video, Date.now());
      if (result.landmarks.length > 0) {
        const landmarks = result.landmarks[0];
        drawHandSkeleton(ctx, landmarks, canvas.width, canvas.height);

        // Calculate avg fingertip distance (wrist to fingertips)
        const fingertips = [8, 12, 16, 20];
        const wrist = landmarks[0];
        let avg = 0;
        for (const i of fingertips) {
          const dx = landmarks[i].x - wrist.x;
          const dy = landmarks[i].y - wrist.y;
          avg += Math.sqrt(dx * dx + dy * dy);
        }
        avg /= fingertips.length;

        // Calibration: collect range of motion after hand is detected
        if (!calibratedRef.current) {
          if (!calibStartTimeRef.current) {
            calibStartTimeRef.current = Date.now();
            setCalibMessage('Show your hand');
          }
          calibHistoryRef.current.push(avg);
          if (avg < calibMinRef.current) calibMinRef.current = avg;
          if (avg > calibMaxRef.current) calibMaxRef.current = avg;
          const elapsed = Date.now() - calibStartTimeRef.current;
          if (avg < 0.03) {
            if (Date.now() - farTimerRef.current > 1000) {
              setCalibMessage('Move hand closer to camera');
            }
          } else {
            farTimerRef.current = 0;
            if (elapsed < 500) {
              setCalibMessage('Show your hand');
            } else if (elapsed < 4500) {
              setCalibMessage('Move hand open and closed');
            } else if (elapsed < 5000) {
              setCalibMessage('Almost ready...');
            }
          }
          if (elapsed >= 5000) {
            const actualRange = calibMaxRef.current - calibMinRef.current;
            const range = Math.max(actualRange, 0.02);
            // Reject if hand was too far (range too small)
            if (actualRange < 0.02) {
              setCalibMessage('Move hand closer to camera');
              calibStartTimeRef.current = Date.now();
              calibMinRef.current = Infinity;
              calibMaxRef.current = 0;
              calibHistoryRef.current = [];
              farTimerRef.current = 0;
              return;
            }
            const midPoint = (calibMinRef.current + calibMaxRef.current) / 2;
            calibMinRef.current = midPoint - range / 2;
            calibMaxRef.current = midPoint + range / 2;
            calibratedRef.current = true;
            calibDistRef.current = calibMinRef.current;
            setCalibMessage('Ready!');
            setTimeout(() => setCalibMessage(null), 1500);
            calibStartTimeRef.current = null;
            calibHistoryRef.current = [];
            handStateRef.current = 'closed';
          }
        }

        // Rep counting using adaptive range from calibration
        if (calibratedRef.current) {
          const range = calibMaxRef.current - calibMinRef.current;
          const openThreshold = calibMinRef.current + range * 0.7;
          const closeThreshold = calibMinRef.current + range * 0.3;
          const active = currentHandRef.current;
          const prev = handStateRef.current;

          if (avg > openThreshold && prev === 'closed') {
            handStateRef.current = 'open';
            repOpenTimeRef.current = Date.now();
          } else if (
            avg < closeThreshold &&
            prev === 'open' &&
            repOpenTimeRef.current
          ) {
            handStateRef.current = 'closed';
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
                calibratedRef.current = false;
                handStateRef.current = 'closed';
                calibMinRef.current = Infinity;
                calibMaxRef.current = 0;
                calibStartTimeRef.current = null;
                calibHistoryRef.current = [];
                farTimerRef.current = 0;
              } else {
                setSwitchMessage('Great job! Both hands complete!');
              }
              setTimeout(() => setSwitchMessage(null), 3000);
            }
            repOpenTimeRef.current = null;
          }

          if (calibDistRef.current && avg < calibDistRef.current * 0.5) {
            if (Date.now() - farTimerRef.current > 1000) {
              setFarWarning('Hand too far away, move closer');
            }
          } else {
            farTimerRef.current = 0;
            setFarWarning(null);
          }
        }
      } else {
        // Throttle warning to once per second
        if (Date.now() - lastWarnRef.current > 1000) {
          console.warn('No hand detected');
          lastWarnRef.current = Date.now();
        }
      }
    }

    if (running) {
      frameRef.current = requestAnimationFrame(detectFrame);
    }
  }

  function stopSession() {
    saveSession();
    stopCamera();
    setRightReps(0);
    setLeftReps(0);
  }

  function resetAndStart() {
    setSwitchMessage(null);
    setRightReps(0);
    setLeftReps(0);
    setCurrentHand('right');
    currentHandRef.current = 'right';
    handStateRef.current = null;
    repsRef.current = { right: 0, left: 0 };
    calibratedRef.current = false;
    calibMinRef.current = Infinity;
    calibMaxRef.current = 0;
    calibStartTimeRef.current = null;
    calibHistoryRef.current = [];
    calibDistRef.current = null;
    farTimerRef.current = 0;
    setCalibMessage(null);
    startCamera();
  }

  function toggleSession() {
    if (running) {
      stopSession();
    } else {
      resetAndStart();
    }
  }

  return (
    <div className="h-screen bg-black flex flex-col overflow-hidden">
      {/* Top bar */}
      <div className="bg-slate-800 text-white flex-shrink-0 pt-12 md:pt-4">
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="text-2xl font-bold">Therapy Session</h1>
        </div>
        <div
          className={
            !running
              ? 'border-[6px] animate-border-pulse rounded-lg mx-4 mb-3 px-4 py-2'
              : 'border-4 border-transparent rounded-lg mx-4 mb-3 px-4 py-2'
          }
        >
          {running ? (
            <div className="flex items-center justify-center gap-2">
              <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse"></span>
              <p className="text-green-400 text-center text-base font-bold">
                Tracking Active
              </p>
            </div>
          ) : (
            <>
              <p className="text-blue-300 text-center text-base">
                Keep hand in frame and do 10 reps, then switch hands
              </p>
              <p className="text-blue-300 text-center text-base">
                Start RIGHT hand. Show your hand to the camera
              </p>
            </>
          )}
        </div>
      </div>

      {/* Camera area - fills remaining space */}
      <div className="flex-1 flex flex-col min-h-0">
        <div
          className="relative w-full flex-1 min-h-0 md:max-w-2xl lg:max-w-3xl mx-auto"
        >
          {modelLoading && !running && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 z-10">
              <div className="w-6 h-6 border-2 border-slate-500 border-t-slate-300 rounded-full animate-spin mb-3"></div>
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
            className={`absolute inset-0 w-full h-full ${running ? '' : 'hidden'}`}
            style={{ transform: 'scaleX(-1)', filter: 'brightness(0.85)', objectFit: 'contain' }}
            playsInline
          />
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 w-full h-full ${running ? '' : 'hidden'}`}
            style={{ transform: 'scaleX(-1)' }}
          />

          {/* Tracking indicator */}
          {running && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
              <div className="bg-black/60 text-white text-sm md:text-lg font-semibold px-3 py-1 md:px-4 md:py-2">
                Currently tracking: {currentHand === 'right' ? 'RIGHT' : 'LEFT'}{' '}
                hand
              </div>
            </div>
          )}

          {/* Calibration message */}
          {running && !calibratedRef.current && !farWarning && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="bg-black/70 text-white text-lg md:text-2xl font-semibold px-4 py-3 md:px-6 md:py-4 text-center">
                <div>
                  {calibMessage || 'Move hand open and closed'}
                  <div className="text-lg mt-2 text-gray-300">
                    Keep hand close to camera
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Distance warning */}
          {farWarning && (
            <div className="absolute inset-0 flex items-center justify-center z-20">
              <div className="bg-red-500/80 text-white text-lg md:text-2xl font-bold px-4 py-3 md:px-6 md:py-4 text-center animate-pulse">
                {farWarning}
              </div>
            </div>
          )}

          {/* Switch / completion message */}
          {switchMessage && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="bg-black/70 text-white text-lg md:text-2xl font-bold px-4 py-3 md:px-6 md:py-4 text-center">
                {switchMessage}
              </div>
            </div>
          )}

          {/* Both hands complete */}
          {running &&
            rightReps >= 10 &&
            leftReps >= 10 &&
            !switchMessage &&
            !completionSaveConfirm && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                <div className="bg-teal-500/90 text-white text-lg md:text-2xl font-bold px-4 py-3 md:px-6 md:py-4 text-center mb-4">
                  Great job! Both hands complete!
                </div>
                <button
                  onClick={() => {
                    setCompletionSaveConfirm(true);
                    restartTimerRef.current = setTimeout(() => {
                      restartTimerRef.current = null;
                      setCompletionSaveConfirm(false);
                      stopSession();
                      resetAndStart();
                    }, 2000);
                  }}
                  className="bg-white text-teal-700 font-bold text-lg px-6 py-2 rounded-lg"
                >
                  {completionSaveConfirm ? 'Session saved!' : 'Save & Restart'}
                </button>
              </div>
            )}
        </div>

        {/* Bottom controls overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-slate-800 text-white z-10">
          <div className="flex items-center justify-between px-4 py-4">
            <div className="flex-1">
              <p>
                Right:{' '}
                <span
                  className={`font-bold ${currentHand === 'right' ? 'text-teal-400' : 'text-slate-400'} text-xl md:text-2xl`}
                >
                  {rightReps}
                </span>
                {' | '}
                Left:{' '}
                <span
                  className={`font-bold ${currentHand === 'left' ? 'text-teal-400' : 'text-slate-400'} text-xl md:text-2xl`}
                >
                  {leftReps}
                </span>
              </p>
            </div>
            <button
              onClick={() => toggleSession()}
              className={`rounded px-4 md:px-6 min-h-[48px] font-semibold text-base md:text-xl text-white ${
                running ? 'bg-red-500' : 'bg-blue-600'
              }`}
            >
              {running ? 'Stop Session' : 'Start Session'}
            </button>
          </div>
          {modelError && (
            <>
              {gpuFallback && (
                <p className="text-amber-300 text-center text-sm pb-1">
                  Running on CPU. Performance may be reduced
                </p>
              )}
              <p className="text-red-400 text-center text-base pb-2">
                {modelError}
              </p>
            </>
          )}
          {camError && (
            <p className="text-red-400 text-center text-base pb-2">{camError}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default TherapyPage;
