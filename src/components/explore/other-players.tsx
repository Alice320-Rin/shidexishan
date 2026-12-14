"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useMultiplayerStore, type RemotePeer } from "@/store/multiplayer-store";
import { NamePlate } from "@/components/explore/name-plate";

/** Distinct classmate avatar with beacon + name — easier to spot outdoors. */
function RemoteScholar({ peer }: { peer: RemotePeer }) {
  const group = useRef<THREE.Group>(null);
  const target = useRef({
    x: peer.x,
    y: peer.y,
    z: peer.z,
    yaw: peer.yaw,
  });
  target.current = { x: peer.x, y: peer.y, z: peer.z, yaw: peer.yaw };

  useFrame((_, dt) => {
    if (!group.current) return;
    const g = group.current;
    const t = target.current;
    const k = 1 - Math.pow(0.0008, dt);
    g.position.x = THREE.MathUtils.lerp(g.position.x, t.x, k);
    g.position.y = THREE.MathUtils.lerp(g.position.y, t.y, k);
    g.position.z = THREE.MathUtils.lerp(g.position.z, t.z, k);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, t.yaw, k);
  });

  return (
    <group
      ref={group}
      position={[peer.x, peer.y, peer.z]}
      rotation={[0, peer.yaw, 0]}
    >
      <mesh position={[0, 2.6, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 2.2, 6]} />
        <meshBasicMaterial color={peer.color} transparent opacity={0.45} />
      </mesh>
      <mesh position={[0, 3.75, 0]}>
        <sphereGeometry args={[0.18, 8, 8]} />
        <meshBasicMaterial color={peer.color} />
      </mesh>

      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.3, 0.42, 1.15, 8]} />
        <meshStandardMaterial
          color={peer.color}
          flatShading
          roughness={0.9}
        />
      </mesh>
      <mesh position={[0, 1.28, 0]}>
        <sphereGeometry args={[0.24, 8, 8]} />
        <meshStandardMaterial color="#e8d5b7" flatShading />
      </mesh>
      <mesh position={[0, 1.52, 0]}>
        <boxGeometry args={[0.42, 0.14, 0.42]} />
        <meshStandardMaterial color="#2c2824" flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.88, 0]}>
        <ringGeometry args={[0.45, 0.7, 20]} />
        <meshBasicMaterial
          color={peer.color}
          transparent
          opacity={0.55}
          side={THREE.DoubleSide}
        />
      </mesh>
      <NamePlate name={peer.name} accent={peer.color} />
    </group>
  );
}

export function OtherPlayers() {
  const remotes = useMultiplayerStore((s) => s.remotes);
  const list = Object.values(remotes);
  if (!list.length) return null;
  return (
    <group>
      {list.map((p) => (
        <RemoteScholar key={p.uid} peer={p} />
      ))}
    </group>
  );
}
