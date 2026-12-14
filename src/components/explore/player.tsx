"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { clampToPlayable, terrainHeight } from "@/lib/terrain";
import { LANDMARK_WORLD, useExploreStore } from "@/store/explore-store";
import { useControlStore } from "@/components/explore/controls";
import { NamePlate } from "@/components/explore/name-plate";

const INTERACT_DIST = 3.8;
const DUSK_RADIUS = 9;
const PLATEAU_CENTER = { x: 8, z: -18 };

/** Tang-style 青衫書生：交領長袍、大袖、方巾、布履 */
function ScholarBody() {
  const robe = "#5b7d8a";
  const robeDeep = "#4a6874";
  const lining = "#f3ebe0";
  const sash = "#8b4513";
  const hat = "#2c2824";

  return (
    <group>
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.28, 0.42, 1.15, 8]} />
        <meshStandardMaterial color={robe} flatShading roughness={0.92} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.42, 0.52, 0.28, 8]} />
        <meshStandardMaterial color={robeDeep} flatShading roughness={0.92} />
      </mesh>
      <mesh position={[-0.08, 0.92, 0.16]} rotation={[0.15, 0.35, -0.2]}>
        <boxGeometry args={[0.22, 0.45, 0.06]} />
        <meshStandardMaterial color={lining} flatShading />
      </mesh>
      <mesh position={[0.08, 0.92, 0.16]} rotation={[0.15, -0.35, 0.2]}>
        <boxGeometry args={[0.22, 0.45, 0.06]} />
        <meshStandardMaterial color={robeDeep} flatShading />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <torusGeometry args={[0.34, 0.035, 6, 14]} />
        <meshStandardMaterial color={sash} flatShading />
      </mesh>
      <mesh position={[0, 0.48, 0.34]}>
        <boxGeometry args={[0.1, 0.12, 0.04]} />
        <meshStandardMaterial color="#7d9b78" flatShading />
      </mesh>
      <mesh position={[-0.42, 0.72, 0.05]} rotation={[0.3, 0, 0.55]}>
        <capsuleGeometry args={[0.14, 0.42, 3, 6]} />
        <meshStandardMaterial color={robe} flatShading />
      </mesh>
      <mesh position={[0.42, 0.72, 0.05]} rotation={[0.3, 0, -0.55]}>
        <capsuleGeometry args={[0.14, 0.42, 3, 6]} />
        <meshStandardMaterial color={robe} flatShading />
      </mesh>
      <mesh position={[-0.55, 0.48, 0.18]} rotation={[0.5, 0, 0.4]}>
        <cylinderGeometry args={[0.11, 0.13, 0.12, 6]} />
        <meshStandardMaterial color={lining} flatShading />
      </mesh>
      <mesh position={[0.55, 0.48, 0.18]} rotation={[0.5, 0, -0.4]}>
        <cylinderGeometry args={[0.11, 0.13, 0.12, 6]} />
        <meshStandardMaterial color={lining} flatShading />
      </mesh>
      <mesh position={[0, 1.28, 0]}>
        <sphereGeometry args={[0.24, 8, 8]} />
        <meshStandardMaterial color="#e8d5b7" flatShading />
      </mesh>
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.1, 8]} />
        <meshStandardMaterial color="#1a1614" flatShading />
      </mesh>
      <mesh position={[0, 1.52, 0]}>
        <boxGeometry args={[0.42, 0.14, 0.42]} />
        <meshStandardMaterial color={hat} flatShading />
      </mesh>
      <mesh position={[0, 1.62, 0]}>
        <boxGeometry args={[0.28, 0.12, 0.28]} />
        <meshStandardMaterial color={hat} flatShading />
      </mesh>
      <mesh position={[-0.16, 1.35, 0.12]} rotation={[0.2, 0, 0.3]}>
        <boxGeometry args={[0.03, 0.22, 0.03]} />
        <meshStandardMaterial color="#3a3330" flatShading />
      </mesh>
      <mesh position={[0.16, 1.35, 0.12]} rotation={[0.2, 0, -0.3]}>
        <boxGeometry args={[0.03, 0.22, 0.03]} />
        <meshStandardMaterial color="#3a3330" flatShading />
      </mesh>
      <mesh position={[-0.12, -0.12, 0.06]}>
        <boxGeometry args={[0.14, 0.08, 0.28]} />
        <meshStandardMaterial color="#3d342c" flatShading />
      </mesh>
      <mesh position={[0.12, -0.12, 0.06]}>
        <boxGeometry args={[0.14, 0.08, 0.28]} />
        <meshStandardMaterial color="#3d342c" flatShading />
      </mesh>
      <mesh position={[0.52, 0.55, 0.08]} rotation={[0.12, 0, 0.1]}>
        <cylinderGeometry args={[0.032, 0.038, 1.65, 5]} />
        <meshStandardMaterial color="#8b6914" flatShading />
      </mesh>
      <mesh position={[-0.3, 0.42, 0.2]}>
        <cylinderGeometry args={[0.07, 0.07, 0.22, 6]} />
        <meshStandardMaterial color="#c4a574" flatShading />
      </mesh>
    </group>
  );
}

export function Player() {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const { camera, gl } = useThree();
  const keys = useControlStore((s) => s.keys);
  const stick = useControlStore((s) => s.stick);
  const lookYaw = useControlStore((s) => s.lookYaw);
  const lookPitch = useControlStore((s) => s.lookPitch);
  const zoom = useControlStore((s) => s.zoom);
  const addLook = useControlStore((s) => s.addLook);
  const addZoom = useControlStore((s) => s.addZoom);
  const setNearby = useExploreStore((s) => s.setNearby);
  const unlocked = useExploreStore((s) => s.unlocked);
  const comfortMode = useExploreStore((s) => s.comfortMode);
  const teleportRequest = useExploreStore((s) => s.teleportRequest);
  const clearTeleport = useExploreStore((s) => s.clearTeleport);
  const setPlayerPos = useExploreStore((s) => s.setPlayerPos);
  const setPlayerYaw = useExploreStore((s) => s.setPlayerYaw);
  const setDuskBlend = useExploreStore((s) => s.setDuskBlend);
  const playerName = useExploreStore((s) => s.playerName);

  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const desiredCam = useMemo(() => new THREE.Vector3(), []);
  const move = useMemo(() => new THREE.Vector3(), []);
  const forward = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const upAxis = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  const yaw = useRef(0);
  const smoothY = useRef<number | null>(null);
  const lastTeleport = useRef(0);
  const posTick = useRef(0);

  // Spawn from store (includes join scatter) so pose sync matches the mesh
  useEffect(() => {
    const applySpawn = () => {
      if (!group.current) return;
      const { x, z } = useExploreStore.getState().playerPos;
      const y = terrainHeight(x, z) + 0.95;
      group.current.position.set(x, y, z);
      smoothY.current = y;
    };
    applySpawn();
    // Re-apply when intro dismisses (scatter) or teleport clears intro path
    const unsub = useExploreStore.subscribe((s, prev) => {
      if (prev.showIntro && !s.showIntro) applySpawn();
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!teleportRequest || !group.current) return;
    if (teleportRequest.token === lastTeleport.current) return;
    lastTeleport.current = teleportRequest.token;
    const y = terrainHeight(teleportRequest.x, teleportRequest.z) + 0.95;
    group.current.position.set(teleportRequest.x, y, teleportRequest.z);
    smoothY.current = y;
    const lm = LANDMARK_WORLD.find((l) => l.id === teleportRequest.id);
    if (lm) {
      yaw.current = Math.atan2(
        lm.position[0] - teleportRequest.x,
        lm.position[2] - teleportRequest.z,
      );
    }
    setPlayerPos(teleportRequest.x, teleportRequest.z);
    clearTeleport();
  }, [teleportRequest, clearTeleport, setPlayerPos]);

  // Drag on WebGL canvas to orbit look (HUD stays clickable above)
  useEffect(() => {
    const el = gl.domElement;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      addLook(-dx * 0.0055, dy * 0.0045);
    };
    const up = () => {
      dragging = false;
      el.style.cursor = "grab";
    };
    el.style.cursor = "grab";
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      addZoom(e.deltaY > 0 ? 0.08 : -0.08);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
    };
  }, [gl, addLook, addZoom]);

  // Keyboard look + zoom: ,/. yaw · R/F pitch · -/= zoom
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const t = e.target;
      if (
        t instanceof HTMLElement &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" ||
          t.isContentEditable)
      ) {
        return;
      }
      if (useExploreStore.getState().showIntro) return;
      const step = e.shiftKey ? 0.35 : 0.2;
      if (e.code === "BracketLeft" || e.code === "Comma") addLook(step, 0);
      if (e.code === "BracketRight" || e.code === "Period") addLook(-step, 0);
      if (e.code === "KeyR") addLook(0, -step * 0.7);
      if (e.code === "KeyF") addLook(0, step * 0.7);
      if (e.code === "Equal" || e.code === "NumpadAdd") addZoom(-0.12);
      if (e.code === "Minus" || e.code === "NumpadSubtract") addZoom(0.12);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [addLook, addZoom]);

  useFrame((_, dt) => {
    if (!group.current || !body.current) return;
    const g = group.current;
    const comfort = comfortMode;
    const speed = comfort ? 4.8 : 7.0;
    const camDist = (comfort ? 13 : 7.2) * zoom;
    const camFollow = comfort ? 0.16 : 0.08;
    const heightSmooth = comfort ? 0.12 : 0.35;

    let ix = stick.x;
    let iz = stick.y;
    if (keys.left) ix -= 1;
    if (keys.right) ix += 1;
    if (keys.up) iz -= 1;
    if (keys.down) iz += 1;

    const len = Math.hypot(ix, iz);
    if (len > 1) {
      ix /= len;
      iz /= len;
    }

    // Move relative to current look yaw
    forward.set(Math.sin(lookYaw), 0, Math.cos(lookYaw)).multiplyScalar(-1);
    right.crossVectors(forward, upAxis).normalize();

    move.set(0, 0, 0);
    move.addScaledVector(right, ix);
    move.addScaledVector(forward, -iz);

    if (move.lengthSq() > 0.0001) {
      move.normalize();
      const nextX = g.position.x + move.x * speed * dt;
      const nextZ = g.position.z + move.z * speed * dt;
      const [cx, cz] = clampToPlayable(nextX, nextZ);
      g.position.x = cx;
      g.position.z = cz;
      yaw.current = Math.atan2(move.x, move.z);
    }

    const targetY = terrainHeight(g.position.x, g.position.z) + 0.95;
    if (smoothY.current == null) smoothY.current = targetY;
    smoothY.current = THREE.MathUtils.lerp(
      smoothY.current,
      targetY,
      1 - Math.pow(1 - heightSmooth, dt * 60),
    );
    g.position.y = smoothY.current;

    body.current.rotation.y = THREE.MathUtils.lerp(
      body.current.rotation.y,
      yaw.current,
      1 - Math.pow(comfort ? 0.08 : 0.001, dt),
    );
    body.current.position.y = 0;

    const onPlateau =
      Math.hypot(g.position.x - PLATEAU_CENTER.x, g.position.z - PLATEAU_CENTER.z) <
      14;
    const pitch = lookPitch;
    const dist = camDist * (onPlateau && comfort ? 0.92 : 1);
    const elev = Math.sin(pitch) * dist + (comfort ? 1.2 : 0.4);
    const planar = Math.cos(pitch) * dist;

    desiredCam.set(
      g.position.x + Math.sin(lookYaw) * planar,
      g.position.y + elev + (comfort ? 2.2 : 1.4),
      g.position.z + Math.cos(lookYaw) * planar,
    );
    lookTarget.set(
      g.position.x,
      g.position.y + (comfort ? 1.0 : 1.35),
      g.position.z,
    );

    camera.position.lerp(desiredCam, 1 - Math.pow(1 - camFollow, dt * 60));
    camera.up.set(0, 1, 0);
    camera.lookAt(lookTarget);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = comfort ? (onPlateau ? 44 : 38) : onPlateau ? 50 : 48;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 0.06);
        camera.updateProjectionMatrix();
      }
    }

    let nearest: number | null = null;
    let best = INTERACT_DIST;
    for (const lm of LANDMARK_WORLD) {
      if (!unlocked.includes(lm.id)) continue;
      const d = Math.hypot(
        g.position.x - lm.position[0],
        g.position.z - lm.position[2],
      );
      if (d < best) {
        best = d;
        nearest = lm.id;
      }
    }
    setNearby(nearest);

    const duskLm = LANDMARK_WORLD.find((l) => l.id === 4)!;
    const duskDist = Math.hypot(
      g.position.x - duskLm.position[0],
      g.position.z - duskLm.position[2],
    );
    const dusk = THREE.MathUtils.clamp(1 - duskDist / DUSK_RADIUS, 0, 1);
    setDuskBlend(dusk);

    posTick.current += dt;
    if (posTick.current > 0.1) {
      posTick.current = 0;
      setPlayerPos(g.position.x, g.position.z);
      setPlayerYaw(yaw.current);
    }
  });

  return (
    <group ref={group}>
      <group ref={body}>
        <ScholarBody />
      </group>
      <NamePlate name={playerName} accent="#7d9b78" self />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.88, 0]}>
        <circleGeometry args={[0.5, 12]} />
        <meshBasicMaterial color="#1a3328" transparent opacity={0.25} />
      </mesh>
    </group>
  );
}
