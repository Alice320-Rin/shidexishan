"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { terrainHeight } from "@/lib/terrain";
import { LANDMARK_WORLD, useExploreStore } from "@/store/explore-store";
import { LEVELS } from "@/lib/game-data";

function LandmarkMesh({
  id,
  position,
  label,
}: {
  id: number;
  position: [number, number, number];
  label: string;
}) {
  const group = useRef<THREE.Group>(null);
  const unlocked = useExploreStore((s) => s.unlocked.includes(id));
  const cleared = useExploreStore((s) => s.cleared.includes(id));
  const nearby = useExploreStore((s) => s.nearbyLandmark === id);
  const quizOpen = useExploreStore((s) => s.activeLandmark !== null);

  const baseY = useMemo(
    () => terrainHeight(position[0], position[2]),
    [position],
  );

  useFrame(({ clock }) => {
    if (!group.current) return;
    const bob = nearby && !quizOpen ? Math.sin(clock.elapsedTime * 2.2) * 0.05 : 0;
    group.current.position.y = baseY + 0.04 + bob;
  });

  const color = cleared ? "#c4a574" : unlocked ? "#2f6f5e" : "#8a9a92";
  // Hide floating labels while quiz is open; only show compact label when nearby
  const showLabel = !quizOpen && nearby;

  return (
    <group ref={group} position={[position[0], baseY, position[2]]}>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.55, 0.7, 0.5, 6]} />
        <meshStandardMaterial color="#9aab9f" flatShading />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[0.42, 0.95, 0.42]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh position={[0, 1.55, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.65, 0.35, 4]} />
        <meshStandardMaterial color="#a65d4e" flatShading />
      </mesh>
      {unlocked && (
        <mesh position={[0, 2.0, 0]}>
          <sphereGeometry args={[0.12, 6, 6]} />
          <meshStandardMaterial
            color={cleared ? "#e8c872" : "#7fd6b0"}
            emissive={cleared ? "#c4a574" : "#2f6f5e"}
            emissiveIntensity={0.45}
          />
        </mesh>
      )}
      {showLabel && (
        <Html
          center
          distanceFactor={28}
          position={[0, 2.45, 0]}
          style={{ pointerEvents: "none" }}
          zIndexRange={[10, 0]}
        >
          <div
            style={{
              background: "rgba(47,111,94,0.9)",
              color: "#fbfefc",
              padding: "2px 7px",
              borderRadius: 3,
              fontSize: 10,
              letterSpacing: "0.12em",
              whiteSpace: "nowrap",
              fontFamily: "Noto Serif TC, serif",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            }}
          >
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}

export function Landmarks() {
  return (
    <group>
      {LANDMARK_WORLD.map((lm) => {
        const level = LEVELS.find((l) => l.id === lm.id);
        if (!level) return null;
        return (
          <LandmarkMesh
            key={lm.id}
            id={lm.id}
            position={lm.position}
            label={lm.label}
          />
        );
      })}
    </group>
  );
}
