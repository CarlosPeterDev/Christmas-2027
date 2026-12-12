// Hand tracking with the MediaPipe "Hands" solution (@mediapipe/hands).
// All engine/model files are served from this site (see vite.config.js), so nothing is
// fetched from third-party hosts at runtime.
const BASE = import.meta.env.BASE_URL || '/';
const HANDS_DIR = `${BASE}mediapipe/hands/`;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-mp-src="${src}"]`);
    if (existing && window.Hands) {
      resolve();
      return;
    }
    const el = document.createElement('script');
    el.src = src;
    el.async = true;
    el.dataset.mpSrc = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error('Could not load the hand-tracking engine.'));
    document.head.appendChild(el);
  });
}

function isMobileDevice() {
  return (
    typeof navigator !== 'undefined' &&
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')
  );
}

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export class HandTrackerService {
  constructor() {
    this.hands = null;
    this.busy = false;
    this.latest = null;
    this.fresh = false;
    this.lastVideoTime = -1;
    this.prevPalm = null;
    this.prevFingersUp = 0;
    this.wasClosedOrPartial = false;
    this.lastClosedTime = 0;
    this.gestureHistory = [];
    this.stableGesture = null;
    this.errorCount = 0;
    this.disposed = false;
    this.failed = false;
    this.lastError = '';
  }

  async init() {
    if (this.hands) return this.hands;
    this.disposed = false;
    this.failed = false;
    this.errorCount = 0;

    await loadScript(`${HANDS_DIR}hands.js`);
    if (!window.Hands) throw new Error('Could not load the hand-tracking engine.');

    const hands = new window.Hands({ locateFile: (file) => `${HANDS_DIR}${file}` });
    hands.setOptions({
      maxNumHands: 2,
      // 0 = lite model (faster on phones), 1 = full model
      modelComplexity: isMobileDevice() ? 0 : 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
      selfieMode: false,
    });
    hands.onResults((results) => this.handleResults(results));
    await hands.initialize();
    this.hands = hands;
    return hands;
  }

  handleResults(results) {
    if (this.disposed) return;
    const landmarks = results?.multiHandLandmarks || [];
    this.latest = this.processHands(landmarks, performance.now());
    this.fresh = true;
  }

    analyzeHand(landmarks) {
    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const thumbIp = landmarks[3];
    const indexTip = landmarks[8];
    const indexMcp = landmarks[5];
    const middleMcp = landmarks[9];
    const pinkyMcp = landmarks[17];

    const palmScale = Math.max(0.04, dist2D(wrist, middleMcp));

    const fingerPairs = [
      [8, 6],
      [12, 10],
      [16, 14],
      [20, 18],
    ];

    let fingersUp = 0;
    const up = [];
    for (const [tipIdx, pipIdx] of fingerPairs) {
      const tipDist = dist2D(landmarks[tipIdx], wrist);
      const pipDist = dist2D(landmarks[pipIdx], wrist);
      const isUp = tipDist > pipDist * 1.06;
      up.push(isUp);
      if (isUp) fingersUp += 1;
    }
    // Pointing: index finger up, middle/ring/pinky curled (thumb doesn't matter).
    const indexOnly = up[0] && !up[1] && !up[2] && !up[3];

    const thumbOut =
      dist2D(thumbTip, pinkyMcp) > dist2D(thumbIp, pinkyMcp) * 1.08 &&
      dist2D(thumbTip, indexMcp) > palmScale * 0.38;
    if (thumbOut) fingersUp += 1;

    const pinchNorm = dist2D(thumbTip, indexTip) / palmScale;
    const pinchFactor = Math.min(1.55, Math.max(0.55, 0.55 + (pinchNorm - 0.18) * 1.05));

    const cx = (wrist.x + indexMcp.x + pinkyMcp.x) / 3;
    const cy = (wrist.y + indexMcp.y + pinkyMcp.y) / 3;
    const roll = Math.atan2(pinkyMcp.y - indexMcp.y, pinkyMcp.x - indexMcp.x);
    const depthZ = Math.min(1.6, Math.max(-1.6, (palmScale - 0.18) * 6.5));

    return {
      fingersUp,
      up,
      thumbOut,
      pinchNorm,
      palmScale,
      thumbPt: { x: thumbTip.x, y: thumbTip.y },
      indexPt: { x: indexTip.x, y: indexTip.y },
      indexOnly,
      tipNX: 1 - indexTip.x,
      tipNY: indexTip.y,
      isFist: fingersUp === 0,
      isOpenPalm: fingersUp === 5,
      pinchFactor,
      cx,
      cy,
      indexTipX: (0.5 - indexTip.x) * 4.8,
      indexTipY: (0.5 - indexTip.y) * 3.0,
      roll,
      depthZ,
    };
  }

// Call every animation frame. Feeds new camera frames to MediaPipe (one at a time) and
  // returns the newest processed hand state, or null when nothing new is available.
  detect(videoEl) {
    if (this.failed || !this.hands || !videoEl) return null;

    if (
      !this.busy &&
      videoEl.readyState >= 2 &&
      videoEl.videoWidth > 0 &&
      videoEl.currentTime !== this.lastVideoTime
    ) {
      this.lastVideoTime = videoEl.currentTime;
      this.busy = true;
      this.hands
        .send({ image: videoEl })
        .then(() => {
          this.errorCount = 0;
        })
        .catch((err) => {
          this.errorCount += 1;
          if (this.errorCount >= 5) {
            this.failed = true;
            this.lastError = err?.message || 'Hand tracking stopped working on this device.';
          }
        })
        .finally(() => {
          this.busy = false;
        });
    }

    if (!this.fresh) return null;
    this.fresh = false;
    return this.latest;
  }

  processHands(hands, nowMs) {
    if (hands.length === 0) {
      this.prevPalm = null;
      this.gestureHistory = [];
      this.wasClosedOrPartial = false;
      return {
        handCount: 0,
        hands: [],
        gestureKey: 'none',
        fingersUp: 0,
        tipNX: 0.5,
        tipNY: 0.5,
        offsetX: 0,
        offsetY: 0,
        indexTipX: 0,
        indexTipY: 0,
        depthZ: 0,
        roll: 0,
        pinchFactor: 1,
        twoHandScale: 1,
        velocity: 0,
        burstTriggered: false,
      };
    }

    const primary = this.analyzeHand(hands[0]);
    const offsetX = (0.5 - primary.cx) * 4.2;
    const offsetY = (0.5 - primary.cy) * 2.6;

    let velocity = 0;
    if (this.prevPalm) {
      velocity = Math.min(
        1.6,
        Math.hypot(primary.cx - this.prevPalm.x, primary.cy - this.prevPalm.y) * 18
      );
    }
    this.prevPalm = { x: primary.cx, y: primary.cy };

    let twoHandScale = 1;
    let colorKey = 0; // fingers shown by the other hand (1-5) pick the colour
    if (hands.length >= 2) {
      const secondary = this.analyzeHand(hands[1]);
      colorKey = Math.min(5, Math.max(0, secondary.fingersUp));
      const span = Math.hypot(primary.cx - secondary.cx, primary.cy - secondary.cy);
      twoHandScale = Math.min(1.85, Math.max(0.65, span * 2.4));
    }

    let burstTriggered = false;
    if (primary.fingersUp <= 2) {
      this.wasClosedOrPartial = true;
      this.lastClosedTime = nowMs;
    } else if (
      primary.isOpenPalm &&
      this.wasClosedOrPartial &&
      nowMs - this.lastClosedTime < 900
    ) {
      burstTriggered = true;
      this.wasClosedOrPartial = false;
    } else if (nowMs - this.lastClosedTime > 1000) {
      this.wasClosedOrPartial = false;
    }
    // A fast open palm (waving it quickly) also makes a burst.
    if (!burstTriggered && primary.isOpenPalm && velocity > 1.0 && nowMs - (this.lastBurst || 0) > 1200) burstTriggered = true;
    if (burstTriggered) this.lastBurst = nowMs;
    this.prevFingersUp = primary.fingersUp;

    // Gesture recognition. One hand: finger count / fist / pointing / a few hand signs.
    // Two hands: total fingers 6-10 pick more shapes; two hands forming a heart make a heart.
    let rawGesture = 'trail';
    const [u1, u2, u3, u4] = primary.up;
    let total = primary.fingersUp;
    let heart = false;
    let second = null;
    if (hands.length >= 2) {
      second = this.analyzeHand(hands[1]);
      total += second.fingersUp;
      const near = (a, b2) => Math.hypot(a.x - b2.x, a.y - b2.y) / Math.max(0.04, primary.palmScale);
      heart = near(primary.indexPt, second.indexPt) < 0.9 && near(primary.thumbPt, second.thumbPt) < 0.9 && primary.fingersUp <= 3 && second.fingersUp <= 3;
    }
    const curled = !u2 && !u3 && !u4;
    if (heart) rawGesture = 'heart';
    else if (hands.length < 2 && primary.pinchNorm < 0.3 && curled && !u1) rawGesture = 'heart'; // finger heart
    else if (hands.length < 2 && primary.pinchNorm < 0.3 && u2 && u3 && u4) rawGesture = 'ok';
    else if (hands.length < 2 && u1 && u4 && !u2 && !u3) rawGesture = 'rock';
    else if (hands.length < 2 && primary.thumbOut && u4 && !u1 && !u2 && !u3) rawGesture = 'call';
    else if (hands.length >= 2 && total >= 6) rawGesture = `t${Math.min(10, total)}`;
    else if (primary.isFist) rawGesture = 'sleigh';
    else if (primary.indexOnly) rawGesture = 'wand';
    else if (primary.fingersUp === 1) rawGesture = 'snowman';
    else if (primary.fingersUp === 2) rawGesture = 'tree';
    else if (primary.fingersUp === 3) rawGesture = 'reindeer';
    else if (primary.fingersUp === 4) rawGesture = 'gift';
    else if (primary.fingersUp >= 5) rawGesture = 'star';

    this.gestureHistory.push(rawGesture);
    if (this.gestureHistory.length > 4) this.gestureHistory.shift();
    if (
      this.gestureHistory.length >= 3 &&
      this.gestureHistory.every((g) => g === rawGesture)
    ) {
      this.stableGesture = rawGesture;
    }

    return {
      handCount: hands.length,
      hands,
      gestureKey: this.stableGesture || rawGesture,
      fingersUp: primary.fingersUp,
      tipNX: primary.tipNX,
      tipNY: primary.tipNY,
      isFist: primary.isFist,
      offsetX,
      offsetY,
      indexTipX: primary.indexTipX,
      indexTipY: primary.indexTipY,
      depthZ: primary.depthZ,
      roll: primary.roll,
      pinchFactor: primary.pinchFactor,
      twoHandScale,
      colorKey: total <= 5 && !heart ? colorKey : 0,
      velocity,
      burstTriggered,
    };
  }

  dispose() {
    this.disposed = true;
    if (this.hands) {
      try {
        this.hands.close();
      } catch {
        // ignore close errors
      }
      this.hands = null;
    }
  }
}
