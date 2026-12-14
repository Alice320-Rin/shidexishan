"use client";

import { Sky } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useExploreStore } from "@/store/explore-store";

export function Atmosphere() {
  const duskBlend = useExploreStore((s) => s.duskBlend);
  const comfortMode = useExploreStore((s) => s.comfortMode);
  const { scene } = useThree();
  const fog = useRef<THREE.Fog>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const wash = useRef<THREE.MeshStandardMaterial | THREE.MeshBasicMaterial>(null);

  const day = useMemo(
    () => ({
      bg: new THREE.Color("#d8efe8"),
      fog: new THREE.Color("#d8efe8"),
      sun: new THREE.Color("#fff4e0"),
      hemiSky: new THREE.Color("#e7f5ef"),
      hemiGround: new THREE.Color("#6f8f7a"),
      sunPos: new THREE.Vector3(18, 28, 12),
      sunIntensity: 1.05,
      ambient: 0.7,
    }),
    [],
  );

  const dusk = useMemo(
    () => ({
      bg: new THREE.Color("#f0c9a0"),
      fog: new THREE.Color("#e8b892"),
      sun: new THREE.Color("#ff9a5c"),
      hemiSky: new THREE.Color("#f5c9a8"),
      hemiGround: new THREE.Color("#6a5548"),
      sunPos: new THREE.Vector3(-6, 8, 16),
      sunIntensity: 0.85,
      ambient: 0.45,
    }),
    [],
  );

  const tmp = useMemo(() => new THREE.Color(), []);
  const skySun = useMemo(() => new THREE.Vector3(8, 2.2, 6), []);

  useFrame(() => {
    const t = duskBlend;
    if (!scene.background || !(scene.background instanceof THREE.Color)) {
      scene.background = day.bg.clone();
    }
    (scene.background as THREE.Color).copy(tmp.copy(day.bg).lerp(dusk.bg, t));

    if (fog.current) {
      fog.current.color.copy(tmp.copy(day.fog).lerp(dusk.fog, t));
      // Push fog out so 外與天際 haze reads before cutting the vista
      fog.current.near = comfortMode ? 42 - t * 6 : 32 - t * 4;
      fog.current.far = comfortMode ? 105 - t * 12 : 92 - t * 10;
    }
    if (sun.current) {
      sun.current.color.copy(tmp.copy(day.sun).lerp(dusk.sun, t));
      sun.current.intensity = THREE.MathUtils.lerp(
        day.sunIntensity,
        dusk.sunIntensity,
        t,
      );
      sun.current.position.lerpVectors(day.sunPos, dusk.sunPos, t);
    }
    if (hemi.current) {
      hemi.current.color.copy(tmp.copy(day.hemiSky).lerp(dusk.hemiSky, t));
      hemi.current.groundColor.copy(
        tmp.copy(day.hemiGround).lerp(dusk.hemiGround, t),
      );
    }
    if (ambient.current) {
      ambient.current.intensity = THREE.MathUtils.lerp(
        day.ambient,
        dusk.ambient,
        t,
      );
    }
    if (wash.current) {
      wash.current.opacity = t > 0.02 ? 0.04 + t * 0.1 : 0;
    }
    skySun.set(8 - t * 10, 2.2 - t * 1.4, 6 + t * 8);
  });

  return (
    <>
      <fog
        ref={fog}
        attach="fog"
        args={comfortMode ? ["#d8efe8", 42, 105] : ["#d8efe8", 32, 92]}
      />
      <ambientLight ref={ambient} intensity={0.7} />
      <directionalLight
        ref={sun}
        position={[18, 28, 12]}
        intensity={1.05}
        color="#fff4e0"
      />
      <hemisphereLight ref={hemi} args={["#e7f5ef", "#6f8f7a", 0.42]} />
      <Sky
        distance={450000}
        sunPosition={skySun}
        inclination={0.48 - duskBlend * 0.22}
        azimuth={0.25 + duskBlend * 0.15}
        mieCoefficient={0.004 + duskBlend * 0.012}
        rayleigh={1.2 - duskBlend * 0.45}
        turbidity={3.2 + duskBlend * 5}
      />
      <mesh position={[0, 10, 0]}>
        <sphereGeometry args={[68, 12, 8]} />
        <meshBasicMaterial
          ref={wash}
          color="#e89a5c"
          transparent
          opacity={0}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}
