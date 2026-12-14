"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { Player } from "@/components/explore/player";
import { Landmarks } from "@/components/explore/landmarks";
import { Atmosphere } from "@/components/explore/atmosphere";
import { OtherPlayers } from "@/components/explore/other-players";
import {
  ChiCunVista,
  DieXueMarkers,
  DistantPeaks,
  FoothillScenery,
  PathStones,
  StreamAndGrove,
  SummitPlatform,
  Terrain,
} from "@/components/explore/terrain-scene";
import { ExploreHud } from "@/components/explore/hud";
import { useMultiplayerSync } from "@/components/explore/use-multiplayer-sync";
import { useExploreBgm } from "@/hooks/use-explore-bgm";
import { useExploreStore } from "@/store/explore-store";
import { useMultiplayerStore } from "@/store/multiplayer-store";

function World() {
  return (
    <>
      <Atmosphere />
      <Terrain />
      <DieXueMarkers />
      <ChiCunVista />
      <FoothillScenery />
      <StreamAndGrove />
      <DistantPeaks />
      <PathStones />
      <SummitPlatform />
      <Landmarks />
      <OtherPlayers />
      <Player />
    </>
  );
}

function MultiplayerBridge() {
  useMultiplayerSync();
  return null;
}

function BgmBridge() {
  useExploreBgm(true);
  return null;
}

export function ExploreExperience() {
  const [mobile, setMobile] = useState(false);
  const showIntro = useExploreStore((s) => s.showIntro);
  const setMode = useMultiplayerStore((s) => s.setMode);
  const setPhase = useMultiplayerStore((s) => s.setPhase);
  const setRoomCode = useMultiplayerStore((s) => s.setRoomCode);
  const setIsHost = useMultiplayerStore((s) => s.setIsHost);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px), (pointer: coarse)");
    const apply = () => setMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Deep-link: /explore?room=XXXX → prefill join flow (user still confirms name)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("room")?.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (fromUrl && fromUrl.length >= 4) {
      setRoomCode(fromUrl);
      // Don't auto-join until user picks "加入" — lobby UI reads joinDraft from URL
    }
  }, [setRoomCode, setMode, setPhase, setIsHost]);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#d8efe8]">
      <div
        className={
          showIntro ? "pointer-events-none h-full w-full" : "h-full w-full"
        }
        aria-hidden={showIntro || undefined}
      >
        <Canvas
          shadows={false}
          dpr={mobile ? [1, 1.15] : [1, 1.4]}
          camera={{ position: [6, 14, 18], fov: 38, near: 0.1, far: 160 }}
          gl={{
            antialias: !mobile,
            powerPreference: "high-performance",
            stencil: false,
            depth: true,
            toneMappingExposure: 1,
          }}
          performance={{ min: 0.5 }}
        >
          <Suspense fallback={null}>
            <World />
          </Suspense>
        </Canvas>
      </div>
      <MultiplayerBridge />
      <BgmBridge />
      <ExploreHud />
    </div>
  );
}
