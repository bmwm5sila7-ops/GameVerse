import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AlertTriangle, ChevronLeft, ChevronRight, Play, RotateCcw, Trophy } from 'lucide-react';
import { soundFX } from '../../utils/sound';

interface Turbo3DGameProps {
  bestScore: number;
  onScoreUpdate: (score: number) => void;
}

type Phase = 'READY' | 'PLAYING' | 'GAME_OVER' | 'WEBGL_ERROR';

const LANE_X = [-2.6, 0, 2.6] as const;

interface TrackObstacle {
  mesh: THREE.Group;
  lane: number;
  z: number;
  active: boolean;
}

interface EnergyCell {
  mesh: THREE.Mesh;
  lane: number;
  z: number;
  active: boolean;
}

export const Turbo3DGame: React.FC<Turbo3DGameProps> = ({ bestScore, onScoreUpdate }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<Phase>('READY');
  const targetLaneRef = useRef<number>(1);
  const scoreRef = useRef<number>(0);
  const speedRef = useRef<number>(22);
  const onScoreUpdateRef = useRef(onScoreUpdate);
  const touchStartXRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<Phase>('READY');
  const [score, setScore] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(180);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    onScoreUpdateRef.current = onScoreUpdate;
  }, [onScoreUpdate]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const resetSignalRef = useRef<(() => void) | null>(null);

  const steer = useCallback((delta: -1 | 1) => {
    if (phaseRef.current !== 'PLAYING') return;
    const next = Math.max(0, Math.min(2, targetLaneRef.current + delta));
    if (next !== targetLaneRef.current) {
      targetLaneRef.current = next;
      soundFX.move();
    }
  }, []);

  const startGame = useCallback(() => {
    soundFX.click();
    if (resetSignalRef.current) {
      resetSignalRef.current();
    }
    phaseRef.current = 'PLAYING';
    setPhase('PLAYING');
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        steer(-1);
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        steer(1);
      } else if (k === ' ' && phaseRef.current !== 'PLAYING' && phaseRef.current !== 'WEBGL_ERROR') {
        e.preventDefault();
        startGame();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [steer, startGame]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL cleanly
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) {
        setErrorMsg('Qurilmangizda WebGL 2 grafikasi qo‘llab-quvvatlanmadi.');
        setPhase('WEBGL_ERROR');
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      setErrorMsg('3D grafik muhitini ishga tushirishda xatolik yuz berdi.');
      setPhase('WEBGL_ERROR');
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setErrorMsg('WebGL renderer ishga tushmadi.');
      setPhase('WEBGL_ERROR');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      setErrorMsg('3D grafik konteksti uzildi. Qayta yuklab ko‘ring.');
      setPhase('WEBGL_ERROR');
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060913);
    scene.fog = new THREE.FogExp2(0x060913, 0.022);

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 140);
    camera.position.set(0, 3.6, 7.2);
    camera.lookAt(0, 0.8, -8);

    // Studio environment reflection
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Lighting rig: warm key + cool hemisphere + rim light
    const hemi = new THREE.HemisphereLight(0x38bdf8, 0x0f172a, 0.75);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 1.8);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa855f7, 1.4);
    rimLight.position.set(-6, 4, -12);
    scene.add(rimLight);

    // Track road & glowing lane rails
    const roadGeo = new THREE.PlaneGeometry(10.5, 160);
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x0b1120,
      roughness: 0.75,
      metalness: 0.2,
    });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, -60);
    road.receiveShadow = true;
    scene.add(road);

    // Side neon guardrails
    const railGeo = new THREE.BoxGeometry(0.18, 0.25, 160);
    const leftRailMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.8,
    });
    const rightRailMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.8,
    });
    const leftRail = new THREE.Mesh(railGeo, leftRailMat);
    leftRail.position.set(-4.6, 0.14, -60);
    const rightRail = new THREE.Mesh(railGeo, rightRailMat);
    rightRail.position.set(4.6, 0.14, -60);
    scene.add(leftRail, rightRail);

    // Scrolling dashed lane dividers (InstancedMesh)
    const dashCount = 40;
    const dashGeo = new THREE.BoxGeometry(0.1, 0.02, 1.8);
    const dashMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.8,
      roughness: 0.3,
    });
    const dashInst = new THREE.InstancedMesh(dashGeo, dashMat, dashCount);
    dashInst.frustumCulled = false;
    scene.add(dashInst);

    const _dummy = new THREE.Object3D();

    // Composite 7-part Hovercraft Group
    const craft = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.25,
      metalness: 0.85,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.1,
      roughness: 0.2,
      metalness: 0.6,
    });
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.1,
      metalness: 0.95,
    });
    const exhaustMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x10b981,
      emissiveIntensity: 2.0,
      roughness: 0.2,
    });

    // 1. Primary hull
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 2.2), hullMat);
    hull.position.y = 0.48;
    hull.castShadow = true;
    craft.add(hull);

    // 2. Tapered nose cone
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.95, 4), accentMat);
    nose.rotation.x = -Math.PI / 2;
    nose.rotation.y = Math.PI / 4;
    nose.position.set(0, 0.46, -1.42);
    craft.add(nose);

    // 3. Canopy
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 1.05), canopyMat);
    canopy.position.set(0, 0.72, -0.15);
    craft.add(canopy);

    // 4-5. Left & Right aerodynamic wings
    const wingGeo = new THREE.BoxGeometry(0.65, 0.1, 1.25);
    const leftWing = new THREE.Mesh(wingGeo, hullMat);
    leftWing.position.set(-0.78, 0.42, 0.25);
    leftWing.rotation.z = 0.12;
    const rightWing = new THREE.Mesh(wingGeo, hullMat);
    rightWing.position.set(0.78, 0.42, 0.25);
    rightWing.rotation.z = -0.12;
    craft.add(leftWing, rightWing);

    // 6-7. Twin rear thruster rings
    const thrusterGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.26, 12);
    const leftThruster = new THREE.Mesh(thrusterGeo, exhaustMat);
    leftThruster.rotation.x = Math.PI / 2;
    leftThruster.position.set(-0.34, 0.46, 1.15);
    const rightThruster = new THREE.Mesh(thrusterGeo, exhaustMat);
    rightThruster.rotation.x = Math.PI / 2;
    rightThruster.position.set(0.34, 0.46, 1.15);
    craft.add(leftThruster, rightThruster);

    craft.position.set(0, 0, 1.5);
    scene.add(craft);

    // Pool of Obstacle Barriers
    const obstaclePool: TrackObstacle[] = [];
    const obsBodyGeo = new THREE.BoxGeometry(1.75, 1.1, 0.7);
    const obsBodyMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0x9f1239,
      emissiveIntensity: 0.9,
      roughness: 0.35,
      metalness: 0.5,
    });
    const obsTrimGeo = new THREE.BoxGeometry(1.85, 0.14, 0.76);
    const obsTrimMat = new THREE.MeshStandardMaterial({
      color: 0xfda4af,
      emissive: 0xf43f5e,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });

    for (let i = 0; i < 8; i++) {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(obsBodyGeo, obsBodyMat);
      body.position.y = 0.55;
      const trim = new THREE.Mesh(obsTrimGeo, obsTrimMat);
      trim.position.y = 1.05;
      grp.add(body, trim);
      grp.visible = false;
      scene.add(grp);
      obstaclePool.push({ mesh: grp, lane: 0, z: -120, active: false });
    }

    // Pool of Collectible Energy Cells
    const cellPool: EnergyCell[] = [];
    const cellGeo = new THREE.OctahedronGeometry(0.45, 0);
    const cellMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 1.6,
      roughness: 0.15,
      metalness: 0.8,
    });
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(cellGeo, cellMat);
      m.visible = false;
      scene.add(m);
      cellPool.push({ mesh: m, lane: 1, z: -120, active: false });
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let scrollOffset = 0;
    let spawnCooldown = 0.8;
    let cellCooldown = 1.1;
    let hudTick = 0;
    let frameId = 0;
    let disposed = false;

    const resetWorld = () => {
      targetLaneRef.current = 1;
      craft.position.x = 0;
      craft.rotation.z = 0;
      scoreRef.current = 0;
      speedRef.current = 24;
      spawnCooldown = 0.75;
      cellCooldown = 1.0;
      setScore(0);
      setSpeedKmh(180);
      obstaclePool.forEach((o) => {
        o.active = false;
        o.mesh.visible = false;
      });
      cellPool.forEach((c) => {
        c.active = false;
        c.mesh.visible = false;
      });
    };
    resetSignalRef.current = resetWorld;

    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      const activePlay = phaseRef.current === 'PLAYING';
      const worldSpeed = activePlay ? speedRef.current : 7;

      // Scroll road dashes
      scrollOffset = (scrollOffset + worldSpeed * delta) % 6;
      for (let i = 0; i < dashCount; i++) {
        const pairIdx = Math.floor(i / 2);
        const laneDividerX = i % 2 === 0 ? -1.3 : 1.3;
        const z = 8 - pairIdx * 6 + scrollOffset;
        _dummy.position.set(laneDividerX, 0.02, z);
        _dummy.updateMatrix();
        dashInst.setMatrixAt(i, _dummy.matrix);
      }
      dashInst.instanceMatrix.needsUpdate = true;

      // Smooth craft lane damping & bank tilt
      const targetX = LANE_X[targetLaneRef.current];
      const prevX = craft.position.x;
      craft.position.x = THREE.MathUtils.damp(craft.position.x, targetX, 12, delta);
      craft.position.y = Math.sin(elapsed * 4.5) * 0.05;
      const lateralVel = (craft.position.x - prevX) / Math.max(delta, 0.001);
      craft.rotation.z = THREE.MathUtils.damp(craft.rotation.z, -lateralVel * 0.035, 10, delta);

      // Smooth camera follow
      camera.position.x = THREE.MathUtils.damp(camera.position.x, craft.position.x * 0.45, 6, delta);

      if (activePlay) {
        scoreRef.current += delta * 12;
        speedRef.current = Math.min(48, speedRef.current + delta * 0.45);

        hudTick += delta;
        if (hudTick > 0.12) {
          hudTick = 0;
          setScore(Math.floor(scoreRef.current));
          setSpeedKmh(Math.floor(speedRef.current * 7.5));
        }

        // Spawn obstacles
        spawnCooldown -= delta;
        if (spawnCooldown <= 0) {
          const inactive = obstaclePool.find((o) => !o.active);
          if (inactive) {
            inactive.active = true;
            inactive.lane = Math.floor(Math.random() * 3);
            inactive.z = -95;
            inactive.mesh.position.set(LANE_X[inactive.lane], 0, inactive.z);
            inactive.mesh.visible = true;
          }
          spawnCooldown = Math.max(0.45, 1.15 - (speedRef.current - 24) * 0.02);
        }

        // Spawn energy cells
        cellCooldown -= delta;
        if (cellCooldown <= 0) {
          const freeCell = cellPool.find((c) => !c.active);
          if (freeCell) {
            freeCell.active = true;
            freeCell.lane = Math.floor(Math.random() * 3);
            freeCell.z = -95;
            freeCell.mesh.position.set(LANE_X[freeCell.lane], 0.65, freeCell.z);
            freeCell.mesh.visible = true;
          }
          cellCooldown = 1.4;
        }

        // Advance obstacles & check collision
        for (const obs of obstaclePool) {
          if (!obs.active) continue;
          obs.z += speedRef.current * delta;
          obs.mesh.position.z = obs.z;

          if (Math.abs(obs.z - craft.position.z) < 1.15 && Math.abs(obs.mesh.position.x - craft.position.x) < 1.15) {
            soundFX.gameOver();
            const finalScore = Math.floor(scoreRef.current);
            setScore(finalScore);
            phaseRef.current = 'GAME_OVER';
            setPhase('GAME_OVER');
            onScoreUpdateRef.current(finalScore);
            break;
          }

          if (obs.z > 9) {
            obs.active = false;
            obs.mesh.visible = false;
          }
        }

        // Advance energy cells & collect
        for (const cell of cellPool) {
          if (!cell.active) continue;
          cell.z += speedRef.current * delta;
          cell.mesh.position.z = cell.z;
          cell.mesh.rotation.y += delta * 3.2;

          if (Math.abs(cell.z - craft.position.z) < 1.2 && Math.abs(cell.mesh.position.x - craft.position.x) < 1.05) {
            cell.active = false;
            cell.mesh.visible = false;
            scoreRef.current += 25;
            setScore(Math.floor(scoreRef.current));
            soundFX.bonus();
          } else if (cell.z > 9) {
            cell.active = false;
            cell.mesh.visible = false;
          }
        }
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      roadGeo.dispose();
      roadMat.dispose();
      railGeo.dispose();
      leftRailMat.dispose();
      rightRailMat.dispose();
      dashGeo.dispose();
      dashMat.dispose();
      hullMat.dispose();
      accentMat.dispose();
      canopyMat.dispose();
      exhaustMat.dispose();
      obsBodyGeo.dispose();
      obsBodyMat.dispose();
      obsTrimGeo.dispose();
      obsTrimMat.dispose();
      cellGeo.dispose();
      cellMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 24) {
      steer(dx > 0 ? 1 : -1);
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full items-center">
      {/* 3D Viewport Container */}
      <div
        className="relative w-full h-[360px] sm:h-[430px] rounded-2xl overflow-hidden border border-violet-500/30 bg-[#060913] shadow-2xl"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div ref={mountRef} className="w-full h-full" />

        {/* Solid/RGBA HUD (no backdrop-blur over WebGL) */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="px-3.5 py-2 rounded-lg bg-[#090E1A]/90 border border-white/15 flex items-center gap-4 text-xs sm:text-sm">
            <div>
              <span className="text-slate-400 mr-1.5">Ochko:</span>
              <span className="font-mono-num font-bold text-sky-400">{score}</span>
            </div>
            <div>
              <span className="text-slate-400 mr-1.5">Tezlik:</span>
              <span className="font-mono-num font-bold text-violet-300">{speedKmh} km/s</span>
            </div>
          </div>

          <div className="px-3.5 py-2 rounded-lg bg-[#090E1A]/90 border border-white/15 flex items-center gap-1.5 text-xs sm:text-sm">
            <Trophy className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400">Rekord:</span>
            <span className="font-mono-num font-bold text-emerald-400">{Math.max(bestScore, score)}</span>
          </div>
        </div>

        {/* Ready Overlay */}
        {phase === 'READY' && (
          <div className="absolute inset-0 bg-[#060913]/80 flex flex-col items-center justify-center p-6 text-center">
            <h3 className="text-2xl font-bold text-white mb-2">3D Neon Trassa</h3>
            <p className="text-sm text-slate-300 max-w-md mb-5">
              Qizil to‘siqlardan chetlanib, yashil energiya kristallarini (+25) yig‘ing. Chapga va o‘ngga harakatlanish uchun strelkalar yoki pastki tugmalardan foydalaning.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-violet-500 hover:bg-violet-400 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              Poygani boshlash
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {phase === 'GAME_OVER' && (
          <div className="absolute inset-0 bg-[#060913]/85 flex flex-col items-center justify-center p-6 text-center">
            <p className="text-xs font-medium text-rose-400 mb-1">To‘qnashuv yuz berdi</p>
            <h3 className="text-3xl font-extrabold text-white font-mono-num mb-2">{score} ochko</h3>
            <p className="text-sm text-slate-300 mb-5">
              Eng yaxshi natija: <span className="font-mono-num text-emerald-400 font-semibold">{Math.max(bestScore, score)}</span>
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Qayta boshlash
            </button>
          </div>
        )}

        {/* WebGL Fallback Error */}
        {phase === 'WEBGL_ERROR' && (
          <div className="absolute inset-0 bg-[#090E1A] flex flex-col items-center justify-center p-6 text-center">
            <AlertTriangle className="w-10 h-10 text-amber-400 mb-3" />
            <h3 className="text-lg font-bold text-white mb-1">3D muhit yuklanmadi</h3>
            <p className="text-sm text-slate-300 max-w-md">{errorMsg || 'Brauzerda WebGL ishlamayapti.'}</p>
          </div>
        )}
      </div>

      {/* Bottom Unified Touch & Control Dock */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 px-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={() => steer(-1)}
            disabled={phase !== 'PLAYING'}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-sky-500/20 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white font-semibold text-sm active:scale-95 transition-transform disabled:opacity-45 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
            Chapga
          </button>
          <button
            type="button"
            onPointerDown={() => steer(1)}
            disabled={phase !== 'PLAYING'}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-sky-500/20 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white font-semibold text-sm active:scale-95 transition-transform disabled:opacity-45 cursor-pointer"
          >
            O‘ngga
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={startGame}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 hover:bg-slate-200 dark:hover:bg-white/5 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          Qayta boshlash
        </button>
      </div>
    </div>
  );
};
