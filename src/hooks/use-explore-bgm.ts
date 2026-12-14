"use client";

import { useEffect } from "react";
import { getInstrumentBgm } from "@/lib/guqin-bgm";
import { useAudioStore } from "@/store/audio-store";
import { useExploreStore } from "@/store/explore-store";

/** Global 《青山入畫》 BGM for the explore scene. */
export function useExploreBgm(enabled: boolean) {
  const muted = useAudioStore((s) => s.muted);
  const volume = useAudioStore((s) => s.volume);
  const showIntro = useExploreStore((s) => s.showIntro);

  useEffect(() => {
    if (!enabled) return;
    const bgm = getInstrumentBgm();
    bgm.setMuted(muted);
    bgm.setVolume(volume);
  }, [enabled, muted, volume]);

  useEffect(() => {
    if (!enabled || showIntro) return;
    const bgm = getInstrumentBgm();
    const kick = () => {
      void bgm.ensureStarted();
    };
    kick();
    window.addEventListener("pointerdown", kick, { once: true });
    window.addEventListener("keydown", kick, { once: true });
    return () => {
      window.removeEventListener("pointerdown", kick);
      window.removeEventListener("keydown", kick);
    };
  }, [enabled, showIntro]);

  useEffect(() => {
    if (!enabled) return;
    return () => {
      try {
        getInstrumentBgm().setVolume(0);
      } catch {
        /* ignore */
      }
    };
  }, [enabled]);
}
