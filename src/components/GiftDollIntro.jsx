import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { ArrowRight, Gift, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { playGiftPop, playSoftFlip } from '../utils/sound';
import { emitSparkBurst } from './SparkCanvas';

const AUTO_ENTER_MS = 13500;

function easeOutBack(x) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function easeOutCubic(x) {
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Helper: builds a sculpted mini 3D pink rose cluster (used on the headband & dress).
 */
function createMiniRose(petalMat, centerMat, scale = 1) {
  const g = new THREE.Group();
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), centerMat);
  g.add(center);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), petalMat);
    petal.position.set(Math.cos(a) * 0.048, Math.sin(a) * 0.048, 0.015);
    petal.scale.set(1.1, 0.9, 0.65);
    g.add(petal);
  }
  g.scale.setScalar(scale);
  return g;
}

/**
 * Fallback CSS/SVG floral princess doll + gift box if WebGL is unavailable.
 */
function FallbackGiftDoll({ stage }) {
  const isWaving = stage === 'wave';
  const isTwirling = stage === 'twirl';
  const isWelcoming = stage === 'welcome';
  return (
    <div className="relative flex h-72 w-72 flex-col items-center justify-end">
      <div
        className="relative z-10 -mb-6 flex flex-col items-center transition-all duration-700"
        style={{
          transform: `translateY(${stage === 'entering' ? '40px' : '-14px'}) scale(${
            stage === 'entering' ? 0.35 : 1
          }) ${isTwirling ? 'rotateY(360deg)' : ''}`,
          opacity: stage === 'entering' ? 0 : 1,
        }}
      >
        <svg viewBox="0 0 200 200" className="h-48 w-48 drop-shadow-[0_14px_24px_rgba(255,130,195,0.45)]">
          {/* Chocolate Brown Bob */}
          <ellipse cx="100" cy="84" rx="52" ry="44" fill="#4f3126" />
          {/* Rose Headband */}
          <path d="M56 62 Q100 28 144 62" stroke="#ffd8e8" strokeWidth="6" fill="none" />
          <circle cx="72" cy="48" r="8" fill="#ff9ac4" />
          <circle cx="128" cy="48" r="8" fill="#ff9ac4" />
          <circle cx="100" cy="40" r="9" fill="#ffb8d6" />
          {/* Face */}
          <circle cx="100" cy="82" r="35" fill="#ffe7dc" />
          {/* Bangs */}
          <path d="M65 72 Q86 44 102 62 Q118 46 135 72 Q122 36 100 40 Q78 36 65 72Z" fill="#59372a" />
          {/* Rosy cheeks */}
          <ellipse cx="78" cy="92" rx="8" ry="4.5" fill="#ff99c2" opacity="0.65" />
          <ellipse cx="122" cy="92" rx="8" ry="4.5" fill="#ff99c2" opacity="0.65" />
          {/* Big Hazel Eyes */}
          <ellipse cx="84" cy="82" rx="8" ry="9" fill="#2c1912" />
          <ellipse cx="116" cy="82" rx="8" ry="9" fill="#2c1912" />
          <circle cx="87" cy="79" r="3" fill="#fff" />
          <circle cx="119" cy="79" r="3" fill="#fff" />
          <path d="M92 94 Q100 101 108 94" stroke="#b95a7a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {/* Left Arm */}
          <line
            x1="70"
            y1="126"
            x2={isWelcoming ? '34' : '50'}
            y2={isWelcoming ? '112' : '148'}
            stroke="#ffe7dc"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Right Arm (raises for wave, opens wide for welcome) */}
          <line
            x1="130"
            y1="126"
            x2={isWaving ? '160' : isWelcoming ? '166' : '150'}
            y2={isWaving ? '84' : isWelcoming ? '112' : '148'}
            stroke="#ffe7dc"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Layered Pink Ruffled Dress */}
          <path d="M68 118 L132 118 L156 176 L44 176 Z" fill="#ffc2dc" />
          <path d="M58 148 Q100 162 142 148 L156 176 L44 176 Z" fill="#ff9ec9" />
          <circle cx="100" cy="134" r="7" fill="#fff0f6" />
        </svg>
      </div>
      <div className="relative z-20 flex h-24 w-40 items-center justify-center rounded-2xl border border-white/50 bg-gradient-to-br from-pink-400 via-fuchsia-300 to-sky-400 shadow-[0_18px_40px_rgba(255,110,199,0.45)]">
        <div className="absolute inset-y-0 w-6 bg-white/80" />
        <Gift className="relative z-10 h-8 w-8 text-pink-500" />
      </div>
    </div>
  );
}

const STAGE_LABELS = {
  entering: 'A special surprise is unwrapping...',
  wave: 'Say Hi! 👋',
  twirl: 'A cute little twirl... ✨',
  welcome: 'Welcome to Shalini’s World! 💖',
};

export default function GiftDollIntro({ onEnter, soundEnabled, onToggleSound }) {
  const mountRef = useRef(null);
  const [stage, setStage] = useState('entering'); // entering | wave | twirl | welcome
  const [webglFailed, setWebglFailed] = useState(false);
  const [progress, setProgress] = useState(0);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  // Stage cues synchronized strictly with the 3D choreography timeline
  useEffect(() => {
    const tOpen = setTimeout(() => {
      if (soundRef.current) playGiftPop();
      emitSparkBurst(window.innerWidth / 2, window.innerHeight * 0.45, 34, 2.1);
    }, 1450);

    const tWave = setTimeout(() => {
      setStage('wave');
      emitSparkBurst(window.innerWidth * 0.56, window.innerHeight * 0.34, 18, 1.3);
    }, 2450);

    const tTwirl = setTimeout(() => {
      setStage('twirl');
      if (soundRef.current) playSoftFlip();
      emitSparkBurst(window.innerWidth / 2, window.innerHeight * 0.42, 26, 1.8);
    }, 4500);

    const tWelcome = setTimeout(() => {
      setStage('welcome');
      if (soundRef.current) playGiftPop();
      emitSparkBurst(window.innerWidth / 2, window.innerHeight * 0.38, 38, 2.2);
    }, 6250);

    return () => {
      clearTimeout(tOpen);
      clearTimeout(tWave);
      clearTimeout(tTwirl);
      clearTimeout(tWelcome);
    };
  }, []);

  // Auto-enter timer with smooth progress bar
  useEffect(() => {
    const start = performance.now();
    const timer = setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, (elapsed / AUTO_ENTER_MS) * 100);
      setProgress(pct);
      if (elapsed >= AUTO_ENTER_MS) {
        clearInterval(timer);
        onEnter();
      }
    }, 80);
    return () => clearInterval(timer);
  }, [onEnter]);

  // Procedural Three.js Scene: Floral Princess Doll + Cute Kitten + Gift Box
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const getSize = () => ({
      w: Math.max(container.clientWidth, 320),
      h: Math.max(container.clientHeight, 260),
    });

    const { w, h } = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 60);
    camera.position.set(0, 1.45, 8.6);
    camera.lookAt(0, 0.65, 0);

    // Warm Rosy + Ice-Blue Studio Lighting
    scene.add(new THREE.HemisphereLight(0xfff1f6, 0x93c5fd, 1.35));

    const keyLight = new THREE.DirectionalLight(0xfffaf5, 1.55);
    keyLight.position.set(4, 7.5, 6.5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const pinkRim = new THREE.PointLight(0xff79c6, 2.2, 16);
    pinkRim.position.set(-4, 2.8, 3.4);
    scene.add(pinkRim);

    const blueRim = new THREE.PointLight(0x38bdf8, 2.2, 16);
    blueRim.position.set(4, 2.5, 3.2);
    scene.add(blueRim);

    // --- Materials matching the uploaded floral princess doll ---
    const boxMat = new THREE.MeshPhysicalMaterial({
      color: 0xffa6d6,
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.78,
    });
    const lidMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      roughness: 0.2,
      metalness: 0.1,
      clearcoat: 0.85,
    });
    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: 0xffc6e8,
      emissiveIntensity: 0.22,
      roughness: 0.16,
      metalness: 0.2,
      clearcoat: 0.9,
    });
    const innerBoxMat = new THREE.MeshStandardMaterial({ color: 0x3b1c5a, roughness: 0.95 });

    const skinMat = new THREE.MeshPhysicalMaterial({
      color: 0xffe6db,
      roughness: 0.5,
      clearcoat: 0.1,
    });
    const hairMat = new THREE.MeshPhysicalMaterial({
      color: 0x4f3126, // soft warm chocolate brown bob
      roughness: 0.34,
      clearcoat: 0.42,
      clearcoatRoughness: 0.28,
    });
    const hairHighlightMat = new THREE.MeshPhysicalMaterial({
      color: 0x6a4333,
      roughness: 0.3,
      clearcoat: 0.48,
    });
    const blushDressMat = new THREE.MeshPhysicalMaterial({
      color: 0xffc6dd, // soft blush pink lace dress
      roughness: 0.38,
      clearcoat: 0.22,
    });
    const laceRuffleMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff0f6, // delicate cream-pink ruffled lace
      roughness: 0.42,
      clearcoat: 0.15,
    });
    const roseDarkMat = new THREE.MeshPhysicalMaterial({
      color: 0xf48fb8,
      roughness: 0.35,
      clearcoat: 0.3,
    });
    const roseLightMat = new THREE.MeshPhysicalMaterial({
      color: 0xffb8d4,
      roughness: 0.32,
      clearcoat: 0.32,
    });
    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff8fc,
      roughness: 0.1,
      metalness: 0.12,
      clearcoat: 1.0,
    });
    const eyeDarkMat = new THREE.MeshPhysicalMaterial({
      color: 0x26150f,
      roughness: 0.04,
      clearcoat: 1.0,
    });
    const irisBrownMat = new THREE.MeshPhysicalMaterial({
      color: 0x6d4732, // warm hazel brown eyes
      roughness: 0.08,
      clearcoat: 0.9,
    });
    const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const blushCheekMat = new THREE.MeshBasicMaterial({
      color: 0xff8bb8,
      transparent: true,
      opacity: 0.52,
    });
    const shoeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffbcd8,
      roughness: 0.28,
      clearcoat: 0.5,
    });
    const lashMat = new THREE.MeshBasicMaterial({ color: 0x24130d });

    // Root stage group
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // --- 1) Gift Box Base ---
    const boxGroup = new THREE.Group();
    stageGroup.add(boxGroup);

    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.32, 1.9), boxMat);
    baseMesh.position.y = -0.58;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    boxGroup.add(baseMesh);

    const innerCavity = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.12, 1.68), innerBoxMat);
    innerCavity.position.y = 0.04;
    boxGroup.add(innerCavity);

    const ribV1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.36, 1.94), ribbonMat);
    ribV1.position.y = -0.57;
    boxGroup.add(ribV1);
    const ribV2 = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.36, 0.26), ribbonMat);
    ribV2.position.y = -0.57;
    boxGroup.add(ribV2);

    // --- 2) Gift Box Lid (hinged at back) ---
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.11, -0.99);
    stageGroup.add(lidPivot);

    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.36, 2.1), lidMat);
    lidMesh.position.set(0, 0.15, 0.99);
    lidPivot.add(lidMesh);

    const lidRib1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.39, 2.14), ribbonMat);
    lidRib1.position.set(0, 0.16, 0.99);
    lidPivot.add(lidRib1);
    const lidRib2 = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.39, 0.28), ribbonMat);
    lidRib2.position.set(0, 0.16, 0.99);
    lidPivot.add(lidRib2);

    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 0.45, 0.99);
    lidPivot.add(bowGroup);
    [-1, 1].forEach((side) => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 14, 24), ribbonMat);
      loop.position.set(side * 0.26, 0.08, 0);
      loop.rotation.y = side * 0.28;
      loop.rotation.z = side * -0.45;
      loop.scale.set(1.1, 0.72, 0.7);
      bowGroup.add(loop);
    });
    bowGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 18), boxMat));

    // --- 3) ADORABLE FLORAL PRINCESS 3D DOLL (matching uploaded image!) ---
    const dollRoot = new THREE.Group();
    dollRoot.position.set(0, -0.5, 0.06);
    dollRoot.scale.set(0.01, 0.01, 0.01);
    stageGroup.add(dollRoot);

    // Legs & Cute Pink Bow Mary-Jane Shoes
    [-0.17, 0.17].forEach((x, idx) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 8, 14), skinMat);
      leg.position.set(x, 0.15, idx === 0 ? 0.04 : -0.02);
      dollRoot.add(leg);

      // Ruffled ankle sock
      const sock = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.036, 10, 18), laceRuffleMat);
      sock.rotation.x = Math.PI / 2;
      sock.position.set(x, 0.06, idx === 0 ? 0.05 : -0.01);
      dollRoot.add(sock);

      // Cute shoe
      const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), shoeMat);
      shoe.position.set(x, -0.02, idx === 0 ? 0.12 : 0.04);
      shoe.scale.set(0.95, 0.62, 1.38);
      dollRoot.add(shoe);

      // Tiny pearl shoe bow dot
      const bowDot = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), pearlMat);
      bowDot.position.set(x, 0.03, idx === 0 ? 0.2 : 0.12);
      dollRoot.add(bowDot);
    });

    // Multi-tiered Blush-Pink Ruffled Lace Princess Dress
    const skirtGroup = new THREE.Group();
    dollRoot.add(skirtGroup);

    // Upper flare
    const skirtTop = new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.56, 36), blushDressMat);
    skirtTop.position.y = 0.68;
    skirtTop.castShadow = true;
    skirtGroup.add(skirtTop);

    // Lower wider flare
    const skirtBottom = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.52, 40), blushDressMat);
    skirtBottom.position.y = 0.44;
    skirtBottom.castShadow = true;
    skirtGroup.add(skirtBottom);

    // Delicate scalloped lace ruffles around the tiers
    [
      { y: 0.2, r: 0.82, count: 16, sz: 0.12 },
      { y: 0.46, r: 0.66, count: 14, sz: 0.1 },
    ].forEach((tier) => {
      for (let i = 0; i < tier.count; i++) {
        const a = (i / tier.count) * Math.PI * 2;
        const ruffle = new THREE.Mesh(new THREE.SphereGeometry(tier.sz, 12, 10), laceRuffleMat);
        ruffle.position.set(Math.cos(a) * tier.r, tier.y, Math.sin(a) * tier.r);
        ruffle.scale.set(1.25, 0.6, 0.85);
        skirtGroup.add(ruffle);
      }
    });

    // Waist Sash & Center Dress Rose
    const waist = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.06, 12, 28), roseLightMat);
    waist.rotation.x = Math.PI / 2;
    waist.position.y = 0.88;
    skirtGroup.add(waist);

    const waistRose = createMiniRose(roseDarkMat, pearlMat, 1.35);
    waistRose.position.set(0.05, 0.84, 0.42);
    skirtGroup.add(waistRose);

    // Scatter mini 3D pink roses on front & back of dress (visible during 360° twirl!)
    [
      [0.34, 0.55, 0.55],
      [-0.3, 0.62, 0.52],
      [0.0, 0.42, 0.72],
      [0.36, 0.56, -0.52],
      [-0.32, 0.6, -0.5],
      [0.0, 0.46, -0.68],
      [-0.58, 0.5, 0.15],
      [0.58, 0.5, -0.15],
    ].forEach(([rx, ry, rz], idx) => {
      const r = createMiniRose(idx % 2 === 0 ? roseLightMat : roseDarkMat, pearlMat, 0.85);
      r.position.set(rx, ry, rz);
      r.lookAt(rx * 2, ry, rz * 2);
      skirtGroup.add(r);
    });

    // Bodice
    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.38, 0.48, 28), blushDressMat);
    bodice.position.y = 1.1;
    dollRoot.add(bodice);

    // Tiny Bodice Flowers
    [-0.14, 0, 0.14].forEach((bx, idx) => {
      const f = createMiniRose(idx === 1 ? roseDarkMat : roseLightMat, pearlMat, 0.62);
      f.position.set(bx, 1.18, 0.32 - Math.abs(bx) * 0.25);
      dollRoot.add(f);
    });

    // Pearl Necklace + tiny Heart Pendant
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), pearlMat);
      bead.position.set(Math.cos(a) * 0.26, 1.34, Math.sin(a) * 0.22);
      dollRoot.add(bead);
    }
    const pendant = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), pearlMat);
    pendant.position.set(0, 1.29, 0.25);
    pendant.scale.set(1.1, 1.25, 0.65);
    dollRoot.add(pendant);

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.16, 16), skinMat);
    neck.position.y = 1.38;
    dollRoot.add(neck);

    // --- Articulated Arms (Puffed Floral Sleeves + Pearl Bracelet) ---
    // Slightly longer arms so both the raised "Hi!" wave & wide-open "Welcome!" arms read unmistakably!
    const armGeo = new THREE.CapsuleGeometry(0.095, 0.52, 10, 18);

    const buildArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.42, 1.24, 0.08);

      const puffSleeve = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 16), laceRuffleMat);
      puffSleeve.position.set(side * 0.03, 0, 0);
      puffSleeve.scale.set(1.15, 0.95, 1.0);
      pivot.add(puffSleeve);

      const sleeveRose = createMiniRose(roseLightMat, pearlMat, 0.72);
      sleeveRose.position.set(side * 0.12, 0.06, 0.13);
      pivot.add(sleeveRose);

      const armMesh = new THREE.Mesh(armGeo, skinMat);
      armMesh.position.set(0, -0.32, 0);
      pivot.add(armMesh);

      const bracelet = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.022, 8, 16), pearlMat);
      bracelet.rotation.x = Math.PI / 2;
      bracelet.position.set(0, -0.5, 0);
      pivot.add(bracelet);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 16), skinMat);
      hand.position.set(0, -0.62, 0.02);
      hand.scale.set(1.05, 1.15, 0.8);
      pivot.add(hand);

      return pivot;
    };

    const leftArm = buildArm(-1); // viewer's left
    const rightArm = buildArm(1); // viewer's right (raises high & waves "Hi!")
    leftArm.rotation.z = -0.42;
    rightArm.rotation.z = 0.42;
    dollRoot.add(leftArm);
    dollRoot.add(rightArm);

    // --- Cute Chibi Head ---
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.88, 0.04);
    dollRoot.add(headGroup);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.62, 38, 38), skinMat);
    headMesh.scale.set(1.05, 0.94, 0.98);
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    // Cute tiny ears
    [-0.6, 0.6].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), skinMat);
      ear.position.set(ex, -0.05, -0.02);
      ear.scale.set(0.65, 1.0, 0.72);
      headGroup.add(ear);
    });

    // Chocolate-Brown Chin-Length Bob Hair!
    // Crown & top dome
    const hairTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.66, 36, 36, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairTop.position.set(0, 0.08, -0.04);
    hairTop.rotation.x = -0.22;
    hairTop.scale.set(1.06, 1.0, 1.04);
    headGroup.add(hairTop);

    // Curved back hair volume (looks gorgeous during the 360° twirl!)
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.66, 32, 32), hairMat);
    hairBack.position.set(0, -0.08, -0.24);
    hairBack.scale.set(1.06, 0.96, 0.88);
    headGroup.add(hairBack);

    // Fluffy curved bob side flares framing cheeks
    [-0.58, 0.58].forEach((sx, i) => {
      const sideBob = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.42, 10, 18), hairMat);
      sideBob.position.set(sx, -0.08, -0.06);
      sideBob.rotation.z = sx > 0 ? 0.16 : -0.16;
      sideBob.rotation.x = 0.08;
      sideBob.scale.set(0.95, 1.0, 1.15);
      headGroup.add(sideBob);

      // Subtle glossy highlight lock
      const sheen = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), hairHighlightMat);
      sheen.position.set(sx * 0.92, 0.24, 0.08 + i * 0.01);
      sheen.scale.set(0.7, 1.15, 0.8);
      headGroup.add(sheen);
    });

    // Wispy side-swept bangs
    [
      { x: -0.34, y: 0.36, z: 0.42, rz: 0.32, sx: 1.0, sy: 0.95 },
      { x: -0.12, y: 0.42, z: 0.48, rz: 0.22, sx: 1.1, sy: 0.88 },
      { x: 0.12, y: 0.41, z: 0.48, rz: -0.18, sx: 1.05, sy: 0.86 },
      { x: 0.34, y: 0.35, z: 0.42, rz: -0.34, sx: 0.98, sy: 0.92 },
    ].forEach((b) => {
      const strand = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), hairMat);
      strand.position.set(b.x, b.y, b.z);
      strand.rotation.z = b.rz;
      strand.scale.set(b.sx, b.sy, 0.46);
      headGroup.add(strand);
    });

    // Pink Rose & Pearl Floral Headband Crown!
    const headband = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.04, 10, 32, Math.PI * 0.95), pearlMat);
    headband.position.set(0, 0.18, 0.06);
    headband.rotation.z = Math.PI * 0.025;
    headband.rotation.x = -0.38;
    headGroup.add(headband);

    // Floral rose clusters across the headband + pearls around the back too
    [-0.56, -0.36, 0.36, 0.56].forEach((ang, idx) => {
      const rose = createMiniRose(idx % 2 === 0 ? roseLightMat : roseDarkMat, pearlMat, idx === 0 || idx === 3 ? 1.15 : 0.9);
      const a = Math.PI / 2 + ang * 1.45;
      rose.position.set(Math.cos(a) * 0.65, 0.16 + Math.sin(a) * 0.56, 0.24 - Math.abs(ang) * 0.14);
      rose.lookAt(rose.position.x * 2, rose.position.y * 1.2, 1.2);
      headGroup.add(rose);
    });
    for (let i = -3; i <= 3; i++) {
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), pearlMat);
      const a = Math.PI / 2 + i * 0.22;
      pearl.position.set(Math.cos(a) * 0.65, 0.19 + Math.sin(a) * 0.55, 0.28);
      headGroup.add(pearl);
    }

    // Big Expressive Hazel-Brown Kawaii Eyes with Double Catchlights & Lashes
    [-0.22, 0.22].forEach((ex) => {
      // Soft brown iris
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.145, 24, 24), irisBrownMat);
      iris.position.set(ex, -0.04, 0.52);
      iris.scale.set(0.96, 1.08, 0.42);
      headGroup.add(iris);

      // Deep glossy pupil center
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 20), eyeDarkMat);
      pupil.position.set(ex, -0.03, 0.56);
      pupil.scale.set(0.94, 1.05, 0.35);
      headGroup.add(pupil);

      // Upper curved eyelashes
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.022, 8, 18, Math.PI * 0.82), lashMat);
      lash.position.set(ex, -0.01, 0.56);
      lash.rotation.z = Math.PI * 0.09;
      headGroup.add(lash);

      // Big upper catchlight & tiny lower sparkle
      const glint1 = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 12), catchlightMat);
      glint1.position.set(ex + 0.042, 0.035, 0.605);
      headGroup.add(glint1);

      const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), catchlightMat);
      glint2.position.set(ex - 0.038, -0.055, 0.6);
      headGroup.add(glint2);

      // Soft arched eyebrows
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.14, 6, 10), hairMat);
      brow.position.set(ex, 0.18, 0.55);
      brow.rotation.z = Math.PI / 2 + (ex < 0 ? 0.12 : -0.12);
      headGroup.add(brow);

      // Rosy Peach Cheeks
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), blushCheekMat);
      cheek.position.set(ex * 1.56, -0.17, 0.46);
      cheek.scale.set(1.18, 0.62, 0.32);
      headGroup.add(cheek);
    });

    // Cute tiny button nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), skinMat);
    nose.position.set(0, -0.11, 0.61);
    nose.scale.set(1.1, 0.78, 0.8);
    headGroup.add(nose);

    // Sweet gentle smile
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.082, 0.017, 10, 20, Math.PI * 0.85),
      new THREE.MeshBasicMaterial({ color: 0xc2637f })
    );
    smile.position.set(0, -0.17, 0.585);
    smile.rotation.z = Math.PI + Math.PI * 0.075;
    headGroup.add(smile);

    // --- 4) Adorable Ginger & White Kitten Friend beside her (inspired by uploaded image!) ---
    const kitten = new THREE.Group();
    kitten.position.set(-0.98, 0.08, 0.25);
    const furWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfff8f2, roughness: 0.72 });
    const furGingerMat = new THREE.MeshStandardMaterial({ color: 0xe8a875, roughness: 0.72 });

    const kBody = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 18), furWhiteMat);
    kBody.scale.set(1.05, 0.9, 1.15);
    kBody.position.y = 0.16;
    kitten.add(kBody);

    // Tiny pink floral collar
    const kCollar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 10, 20), laceRuffleMat);
    kCollar.rotation.x = Math.PI / 2;
    kCollar.position.set(0, 0.3, 0.06);
    kitten.add(kCollar);

    const kHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 22), furWhiteMat);
    kHead.position.set(0, 0.45, 0.08);
    kHead.scale.set(1.08, 0.94, 0.98);
    kitten.add(kHead);

    // Ginger ears & top patches
    const kTopPatch = new THREE.Mesh(
      new THREE.SphereGeometry(0.245, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.46),
      furGingerMat
    );
    kTopPatch.position.set(0, 0.46, 0.06);
    kitten.add(kTopPatch);

    [-0.16, 0.16].forEach((kx) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 12), furGingerMat);
      ear.position.set(kx, 0.68, 0.08);
      ear.rotation.z = kx > 0 ? -0.3 : 0.3;
      kitten.add(ear);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 14), eyeDarkMat);
      eye.position.set(kx * 0.62, 0.43, 0.29);
      kitten.add(eye);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), catchlightMat);
      gl.position.set(kx * 0.62 + 0.015, 0.45, 0.33);
      kitten.add(gl);
    });
    const kCrown = createMiniRose(roseLightMat, pearlMat, 0.58);
    kCrown.position.set(0, 0.68, 0.2);
    kitten.add(kCrown);
    dollRoot.add(kitten);

    // --- 5) Soft Glowing Floating Sparkles ---
    const sparkleCount = 100;
    const sparklePositions = new Float32Array(sparkleCount * 3);
    const sparkleBase = [];
    for (let i = 0; i < sparkleCount; i++) {
      const r = 1.45 + Math.random() * 2.8;
      const theta = Math.random() * Math.PI * 2;
      const y = -0.3 + Math.random() * 3.9;
      sparklePositions[i * 3] = Math.cos(theta) * r;
      sparklePositions[i * 3 + 1] = y;
      sparklePositions[i * 3 + 2] = Math.sin(theta) * r * 0.6;
      sparkleBase.push({ r, theta, y, speed: 0.4 + Math.random() * 0.65 });
    }
    const sparkleGeo = new THREE.BufferGeometry();
    sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3));

    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 64;
    glowCanvas.height = 64;
    const gctx = glowCanvas.getContext('2d');
    if (gctx) {
      const grad = gctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.32, 'rgba(255,186,232,0.92)');
      grad.addColorStop(0.68, 'rgba(125,211,252,0.45)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 64, 64);
    }
    const sparkleTex = new THREE.CanvasTexture(glowCanvas);
    const sparkleMat = new THREE.PointsMaterial({
      size: 0.3,
      map: sparkleTex,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(sparkleGeo, sparkleMat));

    const handleResize = () => {
      const next = getSize();
      camera.aspect = next.w / next.h;
      camera.updateProjectionMatrix();
      renderer.setSize(next.w, next.h);
    };
    window.addEventListener('resize', handleResize);

    // --- 6) Full Choreography Animation Loop ---
    let rafId;
    const startTime = performance.now();

    const animate = () => {
      const elapsed = (performance.now() - startTime) / 1000;

      // 0.0 – 1.3s: Gift box glides in from outside bottom-left & bounces into center
      if (elapsed < 1.3) {
        const t = Math.min(1, elapsed / 1.2);
        const eased = easeOutBack(t);
        stageGroup.position.x = -7.2 * (1 - eased);
        stageGroup.position.y = -2.0 * (1 - easeOutCubic(t)) + Math.sin(t * Math.PI * 2.5) * 0.22;
        stageGroup.position.z = -3.4 * (1 - easeOutCubic(t));
        stageGroup.rotation.y = (1 - t) * -1.2;
      } else {
        stageGroup.position.x = 0;
        stageGroup.position.z = 0;
        stageGroup.position.y = Math.sin((elapsed - 1.3) * 2.1) * 0.06;
        stageGroup.rotation.y = 0;
      }

      // 1.15 – 1.45s: Excited anticipation wiggle on gift box
      if (elapsed >= 1.15 && elapsed < 1.45) {
        boxGroup.rotation.z = Math.sin(elapsed * 45) * 0.065;
      } else {
        boxGroup.rotation.z *= 0.85;
      }

      // 1.45s+: Gift lid pops wide open backward & slightly tucked behind the box
      if (elapsed >= 1.45) {
        const tLid = Math.min(1, (elapsed - 1.45) / 0.65);
        lidPivot.rotation.x = -easeOutBack(tLid) * 2.48;
        lidPivot.position.y = 0.08 + Math.sin(tLid * Math.PI) * 0.32;
      }

      // 1.65 – 2.5s: Doll & Kitten rise smoothly out of the gift box & GROW!
      if (elapsed >= 1.65) {
        const tRise = Math.min(1, (elapsed - 1.65) / 0.9);
        const grow = Math.max(0.01, easeOutBack(tRise) * 1.18);
        dollRoot.scale.setScalar(grow);
        dollRoot.position.y = -0.45 + easeOutCubic(tRise) * 0.68;
        // Tuck gift box gently downward once she is up so her full dress, shoes & kitten shine!
        boxGroup.position.y = -easeOutCubic(tRise) * 0.45;
        lidPivot.position.y = 0.08 - easeOutCubic(tRise) * 0.45;
        kitten.rotation.z = Math.sin(elapsed * 3.2) * 0.05;
      }

      // 2.45 – 4.5s: PHASE "HI!" — Right hand RAISES HIGH FORWARD & SHAKES/WAVES happily!
      if (elapsed >= 2.45 && elapsed < 4.5) {
        const tIn = Math.min(1, (elapsed - 2.45) / 0.35);
        const waveT = elapsed - 2.45;
        // Right arm extends UP and OUT to viewer's right (positive Z swings +side arm outward/up!)
        rightArm.rotation.z = 0.42 + easeOutBack(tIn) * 2.05 + Math.sin(waveT * 11.5) * 0.3;
        rightArm.rotation.x = 0.25 * tIn; // slight forward tilt toward camera
        // Left arm rests gracefully slightly outward
        leftArm.rotation.z = -0.42 - easeOutCubic(tIn) * 0.16;
        leftArm.rotation.x = 0.12 * tIn;
        // Cute tilted smiling head
        headGroup.rotation.z = Math.sin(waveT * 4.5) * 0.1;
        headGroup.rotation.y = Math.sin(waveT * 2.2) * 0.12;
        dollRoot.rotation.y = 0;
      }

      // 4.5 – 6.25s: PHASE "TWIRL" — Joyful full 360° TURN AROUND!
      if (elapsed >= 4.5 && elapsed < 6.25) {
        const tSpin = Math.min(1, (elapsed - 4.5) / 1.55);
        const easedSpin = easeInOutCubic(tSpin);
        dollRoot.rotation.y = easedSpin * Math.PI * 2;
        // Graceful bounce & flared skirt bob during twirl
        dollRoot.position.y = 0.23 + Math.sin(tSpin * Math.PI) * 0.24;
        skirtGroup.rotation.y = Math.sin(tSpin * Math.PI * 2) * 0.14;
        // Arms float gracefully outward while spinning
        rightArm.rotation.z = 0.42 + Math.sin(tSpin * Math.PI) * 1.1;
        leftArm.rotation.z = -0.42 - Math.sin(tSpin * Math.PI) * 1.1;
        rightArm.rotation.x = 0.15;
        leftArm.rotation.x = 0.15;
        headGroup.rotation.z = Math.sin(tSpin * Math.PI * 2) * 0.08;
      }

      // 6.25s+: PHASE "WELCOME!" — Opens BOTH hands WIDE & FORWARD in a super cute welcoming hug pose!
      if (elapsed >= 6.25) {
        const tOpen = Math.min(1, (elapsed - 6.25) / 0.55);
        const openEased = easeOutBack(tOpen);
        const idleT = elapsed - 6.25;
        dollRoot.rotation.y = Math.sin(idleT * 1.1) * 0.08;
        dollRoot.position.y = 0.23 + Math.sin(idleT * 2.6) * 0.06;
        // In Three.js right-handed coords: +Z lifts the RIGHT (+x) arm outward/up, -Z lifts the LEFT (-x) arm outward/up!
        // Positive X swings the -Y arm FORWARD toward the viewer!
        rightArm.rotation.z = 0.42 + openEased * 1.32;
        leftArm.rotation.z = -0.42 - openEased * 1.32;
        rightArm.rotation.x = 0.36 * openEased;
        leftArm.rotation.x = 0.36 * openEased;
        // Sweet welcoming head bob
        headGroup.rotation.z = Math.sin(idleT * 2.4) * 0.07;
        headGroup.rotation.y = Math.sin(idleT * 1.3) * 0.08;
      }

      // Orbiting Sparkles burst wider during twirl & welcome
      const posAttr = sparkleGeo.getAttribute('position');
      const burstFactor =
        elapsed >= 6.25
          ? 1.28 + Math.sin(elapsed * 2) * 0.12
          : elapsed >= 4.5
          ? 1.4
          : elapsed >= 1.45
          ? 1.15
          : 0.45;
      for (let i = 0; i < sparkleCount; i++) {
        const b = sparkleBase[i];
        const angle = b.theta + elapsed * b.speed * (elapsed >= 4.5 && elapsed < 6.25 ? 1.5 : 0.6);
        const r = b.r * burstFactor;
        posAttr.setXYZ(
          i,
          Math.cos(angle) * r,
          b.y + Math.sin(elapsed * 2.2 + i) * 0.25,
          Math.sin(angle) * r * 0.6
        );
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      sparkleTex.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className="no-print fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden px-5 py-4 sm:px-6 sm:py-6"
      style={{
        background:
          'radial-gradient(circle at 22% 28%, rgba(255,110,199,0.42), transparent 46%), radial-gradient(circle at 78% 30%, rgba(56,189,248,0.42), transparent 48%), linear-gradient(135deg, #161438 0%, #241442 48%, #0d2648 100%)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="3D Floral Princess Doll Welcome Animation"
    >
      {/* Top Bar Controls */}
      <div className="relative z-20 flex w-full max-w-5xl items-center justify-between">
        <div className="glass-pill flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium tracking-wide text-pink-100">
          <Sparkles className="h-3.5 w-3.5 text-sky-300" />
          <span>{STAGE_LABELS[stage]}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="glass-pill flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:text-white"
            aria-label={soundEnabled ? 'Mute intro chime' : 'Enable intro chime'}
            title={soundEnabled ? 'Mute sparkle chime' : 'Enable sparkle chime'}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-pink-200" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onEnter}
            className="glass-pill rounded-full px-4 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/20 hover:text-white"
          >
            Skip Intro
          </button>
        </div>
      </div>

      {/* Center 3D Gift Box + Floral Princess Doll + Floating "Hi!" Speech Bubble */}
      <div className="relative z-10 flex min-h-0 w-full max-w-4xl flex-1 flex-col items-center justify-center">
        <div
          ref={mountRef}
          className="relative flex h-[48vh] min-h-[250px] max-h-[410px] w-full max-w-[560px] items-center justify-center"
        >
          {webglFailed && <FallbackGiftDoll stage={stage} />}

          {/* Cute Floating "Hi! 👋" Bubble beside her waving hand */}
          <AnimatePresence>
            {stage === 'wave' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.4, x: -16, y: 12 }}
                animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.6, y: -14 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="glass-card-strong gradient-border-sheen pointer-events-none absolute right-[12%] top-[14%] z-30 rounded-full px-5 py-2 shadow-[0_0_28px_rgba(255,110,199,0.55)]"
              >
                <span className="font-display text-lg font-extrabold text-pink-100 sm:text-2xl">
                  Hi! 👋
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Welcome Message — blossoms open ONLY when she finishes turning & opens both hands! */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.85 }}
          animate={{
            opacity: stage === 'welcome' ? 1 : 0,
            y: stage === 'welcome' ? 0 : 24,
            scale: stage === 'welcome' ? 1 : 0.85,
          }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="glass-card-strong gradient-border-sheen relative mt-1 max-w-xl rounded-3xl px-7 py-3.5 text-center sm:px-9 sm:py-4"
        >
          <p className="font-script text-3xl leading-none text-pink-200 drop-shadow-[0_0_14px_rgba(255,110,199,0.75)] sm:text-5xl">
            Welcome!
          </p>
          <h1 className="mt-0.5 font-display text-xl font-bold tracking-tight text-white sm:text-3xl">
            to <span className="gradient-text">S A Shalini&apos;s World</span>
          </h1>
          <p className="mt-1 text-xs font-medium tracking-wide text-sky-100/90 sm:text-sm">
            Aspiring Product Manager &amp; Data Scientist • Public Speaker
          </p>
        </motion.div>
      </div>

      {/* Bottom Enter CTA */}
      <div className="relative z-20 flex flex-col items-center gap-2 pt-2">
        <button
          type="button"
          onClick={onEnter}
          className="btn-gradient group relative inline-flex items-center gap-2.5 rounded-full px-8 py-3 text-sm font-semibold text-white"
        >
          <span>Enter Portfolio</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
        <div className="h-1 w-40 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-pink-400 via-purple-300 to-sky-400 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-[11px] text-white/60">
          Move your cursor, tap, or scroll inside to sparkle!
        </p>
      </div>
    </motion.div>
  );
}
