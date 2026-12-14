"use client";

import { useMemo } from "react";
import * as THREE from "three";
import {
  DIE_MOUNDS,
  XUE_PITS,
  terrainHeight,
} from "@/lib/terrain";
import { LANDMARK_WORLD } from "@/store/explore-store";

function useIsMobile() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
}

export function Terrain() {
  const mobile = useIsMobile();
  const geo = useMemo(() => {
    const size = 96;
    // Higher density so 垤 / 穴 / 深谷 read from summit
    const segs = mobile ? 56 : 96;
    const geometry = new THREE.PlaneGeometry(size, size, segs, segs);
    geometry.rotateX(-Math.PI / 2);
    const pos = geometry.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const ridge = new THREE.Color("#6f9a7e");
    const mid = new THREE.Color("#7eaa90");
    const valley = new THREE.Color("#4a6e58");
    const pit = new THREE.Color("#2e4338");
    const mound = new THREE.Color("#9ac89a");
    const gorge = new THREE.Color("#5a7a62");
    const waterFloor = new THREE.Color("#5a8fa0");

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = terrainHeight(x, z);
      pos.setY(i, y);

      const yN = terrainHeight(x + 0.6, z);
      const yE = terrainHeight(x, z + 0.6);
      const slope = Math.max(Math.abs(yN - y), Math.abs(yE - y));

      if (y < -0.6 && z > 0) c.copy(pit);
      else if (y < 0.05 && z > 3) c.copy(valley).lerp(waterFloor, 0.45);
      else if (y < 0.55 && z > 0) c.copy(valley);
      else if (slope > 0.85 && z > 2 && y > 0.8) c.copy(gorge);
      else if (slope < 0.28 && y > 1.35 && z > 2) c.copy(mound);
      else if (y > 6) c.copy(ridge);
      else c.copy(mid);

      // Deeper shadow in recesses (洞穴感)
      if (y < -1.0 && z > 2) {
        c.lerp(new THREE.Color("#121c18"), 0.5);
      }

      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    pos.needsUpdate = true;
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    return geometry;
  }, [mobile]);

  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial
        vertexColors
        flatShading
        roughness={0.95}
        metalness={0}
      />
    </mesh>
  );
}

/**
 * Explicit 若垤若穴 props — ant-heaps & cave mouths packed in the foothills
 * so from the summit nothing can hide (莫得遁隱).
 */
export function DieXueMarkers() {
  const mobile = useIsMobile();
  const mounds = mobile ? DIE_MOUNDS.slice(0, 14) : DIE_MOUNDS;
  const pits = mobile ? XUE_PITS.slice(0, 7) : XUE_PITS;

  return (
    <group>
      {mounds.map(([mx, mz, r, h], i) => {
        const y = terrainHeight(mx, mz);
        return (
          <group key={`die-${i}`} position={[mx, y, mz]}>
            {/* 蟻封：stacked earth dome — taller so summit reads 若垤 */}
            <mesh position={[0, h * 0.35, 0]}>
              <sphereGeometry
                args={[r * 1.15, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.58]}
              />
              <meshStandardMaterial
                color={i % 2 === 0 ? "#9bc89a" : "#86b482"}
                flatShading
                roughness={1}
              />
            </mesh>
            <mesh position={[0, h * 0.62, 0]}>
              <sphereGeometry
                args={[r * 0.68, 6, 4, 0, Math.PI * 2, 0, Math.PI * 0.55]}
              />
              <meshStandardMaterial color="#b0d4a6" flatShading roughness={1} />
            </mesh>
            <mesh position={[0, h * 0.82, 0]}>
              <sphereGeometry
                args={[r * 0.32, 5, 3, 0, Math.PI * 2, 0, Math.PI * 0.5]}
              />
              <meshStandardMaterial color="#c4e0b8" flatShading roughness={1} />
            </mesh>
          </group>
        );
      })}

      {pits.map(([px, pz, r], i) => {
        const y = terrainHeight(px, pz);
        return (
          <group key={`xue-${i}`} position={[px, y + 0.08, pz]}>
            {/* 洞穴口：dark lip + deep bowl — readable from afar as 若穴 */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
              <ringGeometry args={[r * 0.28, r * 1.15, 9]} />
              <meshStandardMaterial color="#2a3830" flatShading roughness={1} />
            </mesh>
            <mesh position={[0, -0.35, 0]}>
              <sphereGeometry
                args={[r * 0.72, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.55]}
              />
              <meshStandardMaterial
                color="#0e1612"
                flatShading
                roughness={1}
                side={THREE.BackSide}
              />
            </mesh>
            {/* shadow well so recess stays dark under daylight */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
              <circleGeometry args={[r * 0.4, 8]} />
              <meshBasicMaterial color="#060a08" transparent opacity={0.85} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/** Stream approaching 染溪開路 + grove — elongated corridor */
export function StreamAndGrove() {
  const mobile = useIsMobile();
  const treeCount = mobile ? 22 : 40;

  const trees = useMemo(() => {
    const list: { pos: [number, number, number]; s: number }[] = [];
    for (let i = 0; i < treeCount; i++) {
      const t = i / treeCount;
      // Follow long stream from foothills toward mid-mountain
      const x = -14 + t * 12 + Math.sin(i * 2.1) * 2.4;
      const z = 16 - t * 18 + Math.cos(i * 1.7) * 2.0;
      const y = terrainHeight(x, z);
      list.push({ pos: [x, y, z], s: 0.65 + (i % 5) * 0.12 });
    }
    for (let i = 0; i < (mobile ? 8 : 14); i++) {
      const x = -7 + Math.sin(i * 1.3) * 3.2;
      const z = 4 + Math.cos(i * 1.9) * 2.8;
      list.push({
        pos: [x, terrainHeight(x, z), z],
        s: 0.55 + (i % 3) * 0.1,
      });
    }
    return list;
  }, [mobile, treeCount]);

  const streamPts = useMemo(() => {
    const pts: [number, number, number][] = [];
    const n = mobile ? 22 : 32;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      // Longer 染溪: from near 永州 (~z=17) past landmark 2 (~z=3) toward trail (~z=-4)
      const x = -15 + t * 14 + Math.sin(t * Math.PI * 1.6) * 2.2;
      const z = 17 - t * 22 + Math.sin(t * Math.PI * 2) * 1.2;
      pts.push([x, terrainHeight(x, z) + 0.1, z]);
    }
    return pts;
  }, [mobile]);

  return (
    <group>
      {streamPts.map((p, i) => (
        <mesh
          key={`w-${i}`}
          position={p}
          rotation={[-Math.PI / 2, 0, i * 0.08]}
        >
          <planeGeometry args={[2.6, 1.35]} />
          <meshStandardMaterial
            color="#7eb8d0"
            transparent
            opacity={0.8}
            roughness={0.25}
            metalness={0.05}
            depthWrite={false}
          />
        </mesh>
      ))}
      {trees.map((t, i) => (
        <group key={`t-${i}`} position={t.pos} scale={t.s}>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 1.1, 5]} />
            <meshStandardMaterial color="#6b4f2e" flatShading />
          </mesh>
          <mesh position={[0, 1.35, 0]}>
            <coneGeometry args={[0.55, 1.2, 6]} />
            <meshStandardMaterial color="#3f6d54" flatShading />
          </mesh>
          <mesh position={[0, 1.95, 0]}>
            <coneGeometry args={[0.38, 0.85, 6]} />
            <meshStandardMaterial color="#4f8566" flatShading />
          </mesh>
        </group>
      ))}
      {Array.from({ length: mobile ? 12 : 20 }).map((_, i) => {
        const t = i / 20;
        const x = -12 + t * 10 + Math.sin(i * 2.4) * 2;
        const z = 14 - t * 16 + Math.cos(i * 1.6) * 2;
        return (
          <mesh
            key={`b-${i}`}
            position={[x, terrainHeight(x, z) + 0.25, z]}
          >
            <sphereGeometry args={[0.35 + (i % 3) * 0.08, 6, 4]} />
            <meshStandardMaterial color="#5a8a6a" flatShading />
          </mesh>
        );
      })}
    </group>
  );
}

export function DistantPeaks() {
  const peaks = useMemo(
    () =>
      [
        // far north backdrop
        [26, -30, 8, 12],
        [-28, -20, 7, 10],
        [-4, -38, 11, 15],
        [34, -6, 6, 9],
        // southern foothill ridges — keep lower so summit can look over them
        [18, 22, 5, 3.2],
        [-16, 24, 4.5, 2.8],
        [6, 28, 6, 3.4],
        [-4, 26, 4, 2.5],
        [24, 16, 4, 2.6],
        [-22, 18, 4.2, 2.5],
        // farther haze ridge line (與天際交接)
        [12, 32, 7, 2.4],
        [-10, 33, 6.5, 2.2],
        [0, 35, 8, 2.6],
        [20, 30, 5.5, 2.0],
        [-20, 30, 5.5, 2.0],
        [30, 26, 4.5, 1.8],
        [-28, 27, 4.8, 1.8],
      ] as [number, number, number, number][],
    [],
  );

  return (
    <group>
      {peaks.map(([x, z, r, h], i) => {
        const far = i >= 10;
        const mid = i >= 4 && i < 10;
        return (
          <mesh
            key={i}
            position={[x, Math.max(0.5, terrainHeight(x, z)) + h * 0.2, z]}
          >
            <coneGeometry args={[r, h, far ? 4 : 5]} />
            <meshStandardMaterial
              color={
                far
                  ? "#8aafa0"
                  : mid
                    ? "#6a9a7c"
                    : i % 2 === 0
                      ? "#5f8f7c"
                      : "#4a7364"
              }
              flatShading
              roughness={1}
              transparent={mid || far}
              opacity={far ? 0.45 : mid ? 0.82 : 1}
            />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * 尺寸千里 vista: 縈青繚白 — winding white water + green belts,
 * packed so near as inches yet spanning a thousand li; 外與天際，四望如一.
 */
export function ChiCunVista() {
  const mobile = useIsMobile();

  const waterRibbons = useMemo(() => {
    const ribbons: { pts: [number, number, number][]; w: number }[] = [];
    const make = (
      x0: number,
      z0: number,
      x1: number,
      z1: number,
      bend: number,
      bend2: number,
      w: number,
      n: number,
    ) => {
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x =
          x0 +
          (x1 - x0) * t +
          Math.sin(t * Math.PI) * bend +
          Math.sin(t * Math.PI * 2.2) * bend2;
        const z = z0 + (z1 - z0) * t + Math.cos(t * Math.PI * 1.4) * bend2 * 0.4;
        // Settle into valley floors
        const y = Math.min(
          terrainHeight(x, z) + 0.06,
          terrainHeight(x + 0.4, z) + 0.06,
          terrainHeight(x - 0.4, z) + 0.06,
        );
        pts.push([x, y, z]);
      }
      ribbons.push({ pts, w });
    };
    // 繚白：數道偏亮白水縈繞山谷（絕頂遠望需夠醒目）
    make(-16, 7, 12, 21, 5, 1.8, 3.4, mobile ? 12 : 22);
    make(-6, 5, 18, 19, -4.2, 1.4, 2.8, mobile ? 12 : 20);
    make(4, 4, -12, 23, 3.2, 1.2, 2.4, mobile ? 10 : 18);
    make(-18, 12, 8, 26, 2.5, 2.0, 2.6, mobile ? 10 : 18);
    make(10, 8, -4, 24, -2.8, 1.5, 2.2, mobile ? 8 : 16);
    make(-2, 9, 14, 28, 3.6, 1.6, 2.0, mobile ? 8 : 14);
    return ribbons;
  }, [mobile]);

  const greenBelts = useMemo(() => {
    const belts: { x: number; z: number; s: number; rot: number; tall: number }[] =
      [];
    const n = mobile ? 14 : 22;
    for (let i = 0; i < n; i++) {
      // 緊迫族聚 — dense packing across foothills
      const col = i % 6;
      const row = Math.floor(i / 6);
      const x = -16 + col * 5.2 + (row % 2) * 2.4 + Math.sin(i * 1.7) * 1.2;
      const z = 7 + row * 4.2 + Math.cos(i * 1.3) * 1.5;
      belts.push({
        x,
        z,
        s: 0.75 + (i % 4) * 0.12,
        rot: i * 0.55,
        tall: 1.8 + (i % 5) * 0.35,
      });
    }
    return belts;
  }, [mobile]);

  return (
    <group>
      {waterRibbons.map((ribbon, ri) =>
        ribbon.pts.map((p, i) => (
          <mesh
            key={`wr-${ri}-${i}`}
            position={p}
            rotation={[-Math.PI / 2, 0, i * 0.08 + ri * 0.2]}
          >
            <planeGeometry args={[ribbon.w * (1 - i * 0.01), 1.55]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? "#f5fcff" : "#e8f6fb"}
              transparent
              opacity={0.92 - i * 0.01}
              roughness={0.08}
              metalness={0.12}
              depthWrite={false}
              emissive="#cfe8f2"
              emissiveIntensity={0.18}
            />
          </mesh>
        )),
      )}

      {/* 縈青：青山帶逶迤穿插深谷 */}
      {greenBelts.map((b, i) => {
        const y = terrainHeight(b.x, b.z);
        return (
          <group key={`gr-${i}`} position={[b.x, y, b.z]} rotation={[0, b.rot, 0]}>
            <mesh position={[0, b.tall * 0.35, 0]} scale={b.s}>
              <capsuleGeometry args={[0.85, b.tall, 3, 6]} />
              <meshStandardMaterial
                color={i % 3 === 0 ? "#3f7554" : i % 3 === 1 ? "#4f8566" : "#5f9a72"}
                flatShading
                transparent
                opacity={0.78}
              />
            </mesh>
            {/* secondary ridge nub — 攢蹙累積 */}
            <mesh
              position={[0.9, b.tall * 0.2, 0.4]}
              scale={b.s * 0.65}
            >
              <capsuleGeometry args={[0.55, b.tall * 0.6, 3, 5]} />
              <meshStandardMaterial
                color="#5a8f68"
                flatShading
                transparent
                opacity={0.65}
              />
            </mesh>
          </group>
        );
      })}

      {/* 外與天際 — layered horizon mist; 四望如一 */}
      <mesh position={[0, 2.8, 30]} rotation={[0.15, 0, 0]}>
        <planeGeometry args={[95, 12]} />
        <meshBasicMaterial
          color="#dceee6"
          transparent
          opacity={0.5}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 4.2, 34]} rotation={[0.1, 0, 0]}>
        <planeGeometry args={[105, 14]} />
        <meshBasicMaterial
          color="#e4f0ea"
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 6.0, 38]} rotation={[0.06, 0, 0]}>
        <planeGeometry args={[110, 12]} />
        <meshBasicMaterial
          color="#cfe0d8"
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 8.5, 41]} rotation={[0.03, 0, 0]}>
        <planeGeometry args={[120, 10]} />
        <meshBasicMaterial
          color="#b8d0c8"
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>

      {/* soft side veils so 四望 feels continuous */}
      <mesh position={[36, 5, 18]} rotation={[0, -Math.PI / 2.4, 0.05]}>
        <planeGeometry args={[50, 16]} />
        <meshBasicMaterial
          color="#d0e4da"
          transparent
          opacity={0.3}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-36, 5, 18]} rotation={[0, Math.PI / 2.4, -0.05]}>
        <planeGeometry args={[50, 16]} />
        <meshBasicMaterial
          color="#d0e4da"
          transparent
          opacity={0.3}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function PathStones() {
  const mobile = useIsMobile();
  const stones = useMemo(() => {
    const list: [number, number, number][] = [];
    const n = mobile ? 22 : 36;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      // interpolate along landmark path
      const a = Math.min(LANDMARK_WORLD.length - 2, Math.floor(t * (LANDMARK_WORLD.length - 1)));
      const localT = t * (LANDMARK_WORLD.length - 1) - a;
      const p0 = LANDMARK_WORLD[a].position;
      const p1 = LANDMARK_WORLD[a + 1].position;
      const x = p0[0] + (p1[0] - p0[0]) * localT;
      const z = p0[2] + (p1[2] - p0[2]) * localT;
      list.push([x, terrainHeight(x, z) + 0.06, z]);
    }
    return list;
  }, [mobile]);

  return (
    <group>
      {stones.map((p, i) => (
        <mesh key={i} position={p}>
          <boxGeometry args={[0.5, 0.1, 0.65]} />
          <meshStandardMaterial color="#c9b89a" flatShading roughness={1} />
        </mesh>
      ))}
    </group>
  );
}


/** Summit markers only — no flat decks (gentle hill underfoot) */
export function SummitPlatform() {
  const peak = LANDMARK_WORLD.find((l) => l.id === 3)!;
  const dusk = LANDMARK_WORLD.find((l) => l.id === 4)!;
  const unity = LANDMARK_WORLD.find((l) => l.id === 5)!;
  const yPeak = terrainHeight(peak.position[0], peak.position[2]);
  const yDusk = terrainHeight(dusk.position[0], dusk.position[2]);
  const yUnity = terrainHeight(unity.position[0], unity.position[2]);

  return (
    <group>
      <group position={[peak.position[0], yPeak, peak.position[2]]}>
        <mesh position={[0, 0.12, 2.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.35, 0.65, 3]} />
          <meshStandardMaterial color="#c4a574" flatShading />
        </mesh>
        <mesh position={[0, 0.28, 3.1]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.22, 0.45, 3]} />
          <meshStandardMaterial color="#a65d4e" flatShading />
        </mesh>
        {[
          [-1.4, -0.8],
          [1.4, -0.8],
          [0, -1.6],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.22, z]}>
            <cylinderGeometry args={[0.32, 0.36, 0.32, 6]} />
            <meshStandardMaterial color="#8a9a88" flatShading />
          </mesh>
        ))}
      </group>

      <group position={[dusk.position[0], yDusk, dusk.position[2]]}>
        {[
          [-0.7, -0.7],
          [0.7, -0.7],
          [-0.7, 0.7],
          [0.7, 0.7],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.85, z]}>
            <cylinderGeometry args={[0.08, 0.1, 1.5, 5]} />
            <meshStandardMaterial color="#6b4f2e" flatShading />
          </mesh>
        ))}
        <mesh position={[0, 1.75, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[1.5, 0.55, 4]} />
          <meshStandardMaterial color="#a65d4e" flatShading />
        </mesh>
      </group>

      <mesh
        position={[unity.position[0], yUnity + 0.1, unity.position[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.9, 1.6, 10]} />
        <meshStandardMaterial color="#7a9a8a" flatShading />
      </mesh>
    </group>
  );
}

/**
 * 中式茅屋：泥牆／木構，人字形茅草頂，屋脊為單一稜線（非平面、非雙脊）。
 */
export function FoothillScenery() {
  const mobile =
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;

  const hx = -20.5;
  const hz = 14.5;
  const baseY = terrainHeight(hx, hz);

  const flowers = useMemo(() => {
    const colors = ["#e8a0a0", "#e8d48a", "#c5a0d0", "#f0c4a0", "#a0c8e8"];
    const list: { p: [number, number, number]; c: string; s: number }[] = [];
    for (let i = 0; i < (mobile ? 12 : 20); i++) {
      const x = -18 + Math.sin(i * 1.7) * 5 + (i % 4) * 0.4;
      const z = 12 + Math.cos(i * 2.1) * 5;
      list.push({
        p: [x, terrainHeight(x, z) + 0.12, z],
        c: colors[i % colors.length],
        s: 0.1 + (i % 4) * 0.03,
      });
    }
    return list;
  }, [mobile]);

  /** Gable thatch: two slopes share one ridge edge along Z */
  const thatchGeo = useMemo(() => {
    const hw = 2.35; // half-width (eave to center)
    const hd = 1.85; // half-depth along ridge
    const rise = 1.35; // ridge height above wall plate
    const positions = new Float32Array([
      // left slope
      -hw, 0, -hd,
      0, rise, -hd,
      0, rise, hd,
      -hw, 0, -hd,
      0, rise, hd,
      -hw, 0, hd,
      // right slope
      hw, 0, -hd,
      0, rise, hd,
      0, rise, -hd,
      hw, 0, -hd,
      hw, 0, hd,
      0, rise, hd,
    ]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  /** Triangular gable ends (front/back) under the thatch */
  const gableEndGeo = useMemo(() => {
    const hw = 2.05;
    const rise = 1.2;
    const positions = new Float32Array([
      -hw, 0, 0,
      hw, 0, 0,
      0, rise, 0,
    ]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  const wall = "#c4a574";
  const wallDark = "#9a7a4e";
  const timber = "#5a4030";
  const thatch = "#8a7348";
  const thatchDark = "#6e5a38";
  const thatchLight = "#9a8558";
  const straw = "#b89a5c";
  const door = "#3d2e22";

  /** Layered thatch strips + straw tufts on both slopes (ridge stays a single edge) */
  const thatchDressing = useMemo(() => {
    const rise = 1.35;
    const hw = 2.35;
    const strips: {
      pos: [number, number, number];
      rot: [number, number, number];
      size: [number, number, number];
      color: string;
    }[] = [];
    const tufts: {
      pos: [number, number, number];
      scale: number;
      color: string;
    }[] = [];

    const slopeAngle = Math.atan2(rise, hw);

    for (const side of [-1, 1] as const) {
      // Horizontal thatch courses from eave up toward ridge (stop before peak)
      for (let row = 0; row < 5; row++) {
        const t = 0.12 + row * 0.16; // 0..1 toward ridge, leave top clear
        const x = side * hw * (1 - t);
        const y = rise * t + 0.04;
        const thickness = 0.14 + (row % 2) * 0.03;
        strips.push({
          pos: [x, 2.15 + y, 0],
          rot: [0, 0, side * -slopeAngle],
          size: [thickness, 0.1, 3.5 - row * 0.12],
          color: row % 2 === 0 ? thatchDark : thatchLight,
        });
      }
      // Vertical straw bundles along the slope
      for (let col = 0; col < (mobile ? 5 : 7); col++) {
        const z = -1.5 + col * (3.0 / (mobile ? 4 : 6));
        for (let row = 0; row < 4; row++) {
          const t = 0.18 + row * 0.18;
          const x = side * hw * (1 - t);
          const y = rise * t + 0.08;
          tufts.push({
            pos: [x + side * 0.05, 2.15 + y, z + (row % 2) * 0.08],
            scale: 0.1 + (row % 3) * 0.025,
            color: (col + row) % 2 ? straw : thatch,
          });
        }
      }
      // Eave fringe — hanging straw at the drip edge
      for (let i = 0; i < (mobile ? 6 : 9); i++) {
        const z = -1.6 + i * (3.2 / (mobile ? 5 : 8));
        tufts.push({
          pos: [side * hw * 0.92, 2.2, z],
          scale: 0.14 + (i % 3) * 0.02,
          color: i % 2 ? thatchDark : straw,
        });
      }
    }
    return { strips, tufts };
  }, [mobile]);

  return (
    <group>
      <group position={[hx, baseY, hz]} rotation={[0, 0.35, 0]}>
        {/* Raised earth platform */}
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[4.6, 0.14, 3.8]} />
          <meshStandardMaterial color="#7a6a4e" flatShading roughness={1} />
        </mesh>

        {/* Mud-brick / plaster walls */}
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[3.9, 2.0, 3.1]} />
          <meshStandardMaterial color={wall} flatShading roughness={1} />
        </mesh>
        {/* Corner timber posts */}
        {[
          [-1.85, 1.55],
          [1.85, 1.55],
          [-1.85, -1.45],
          [1.85, -1.45],
        ].map(([x, z], i) => (
          <mesh key={`corner-${i}`} position={[x, 1.05, z]}>
            <boxGeometry args={[0.18, 2.05, 0.18]} />
            <meshStandardMaterial color={timber} flatShading />
          </mesh>
        ))}
        {/* Wall plate beam */}
        <mesh position={[0, 2.08, 0]}>
          <boxGeometry args={[4.05, 0.12, 3.25]} />
          <meshStandardMaterial color={timber} flatShading />
        </mesh>

        {/* Door */}
        <mesh position={[0, 0.95, 1.58]}>
          <boxGeometry args={[0.85, 1.55, 0.08]} />
          <meshStandardMaterial color={door} flatShading />
        </mesh>
        <mesh position={[0, 0.95, 1.64]}>
          <boxGeometry args={[0.95, 1.65, 0.05]} />
          <meshStandardMaterial color={timber} flatShading />
        </mesh>
        {/* Small lattice window */}
        <mesh position={[-1.15, 1.35, 1.58]}>
          <boxGeometry args={[0.7, 0.55, 0.06]} />
          <meshStandardMaterial color="#2a2218" flatShading />
        </mesh>
        {[-0.2, 0, 0.2].map((dx, i) => (
          <mesh key={`lat-v-${i}`} position={[-1.15 + dx, 1.35, 1.62]}>
            <boxGeometry args={[0.04, 0.5, 0.03]} />
            <meshStandardMaterial color={timber} flatShading />
          </mesh>
        ))}
        {[-0.15, 0.15].map((dy, i) => (
          <mesh key={`lat-h-${i}`} position={[-1.15, 1.35 + dy, 1.62]}>
            <boxGeometry args={[0.65, 0.04, 0.03]} />
            <meshStandardMaterial color={timber} flatShading />
          </mesh>
        ))}

        {/* 人字茅草頂 base — single ridge edge */}
        <mesh geometry={thatchGeo} position={[0, 2.15, 0]} castShadow={false}>
          <meshStandardMaterial
            color={thatch}
            flatShading
            roughness={1}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Thatched courses + straw tufts on slopes */}
        {thatchDressing.strips.map((s, i) => (
          <mesh key={`course-${i}`} position={s.pos} rotation={s.rot}>
            <boxGeometry args={s.size} />
            <meshStandardMaterial color={s.color} flatShading roughness={1} />
          </mesh>
        ))}
        {thatchDressing.tufts.map((t, i) => (
          <mesh
            key={`straw-${i}`}
            position={t.pos}
            rotation={[
              t.pos[1] < 2.35 ? Math.PI * 0.85 : 0.35,
              0,
              t.pos[0] > 0 ? 0.25 : -0.25,
            ]}
          >
            <coneGeometry args={[t.scale * 0.7, t.scale * 2.2, 5]} />
            <meshStandardMaterial color={t.color} flatShading roughness={1} />
          </mesh>
        ))}

        {/* Gable end walls under roof */}
        <mesh geometry={gableEndGeo} position={[0, 2.15, 1.56]}>
          <meshStandardMaterial
            color={wallDark}
            flatShading
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh
          geometry={gableEndGeo}
          position={[0, 2.15, -1.56]}
          rotation={[0, Math.PI, 0]}
        >
          <meshStandardMaterial
            color={wallDark}
            flatShading
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      <group
        position={[-10, terrainHeight(-10, 10) + 0.2, 10]}
        rotation={[0, 0.55, 0]}
      >
        <mesh>
          <boxGeometry args={[4.2, 0.14, 1.1]} />
          <meshStandardMaterial color="#8b6914" flatShading />
        </mesh>
      </group>

      {[0, 1, 2].map((i) => (
        <mesh
          key={`f-${i}`}
          position={[
            -17 + i * 1.8,
            terrainHeight(-17 + i * 1.8, 11) + 0.04,
            11 + i * 0.5,
          ]}
          rotation={[-Math.PI / 2, 0, 0.12]}
        >
          <planeGeometry args={[1.8, 1.3]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? "#8fbc6e" : "#a8c97a"}
            flatShading
          />
        </mesh>
      ))}

      {flowers.map((f, i) => (
        <mesh key={`fl-${i}`} position={f.p}>
          <sphereGeometry args={[f.s, 5, 4]} />
          <meshStandardMaterial color={f.c} flatShading />
        </mesh>
      ))}
    </group>
  );
}

