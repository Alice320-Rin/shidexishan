"use client";

/**
 * Global explore BGM: 《青山入畫》（古風純音樂）
 * Recording: 凱楓 — educational classroom use.
 */

const BGM_SRC = "/audio/qingshan-ruhua.mp3";

/** Kept for call-site compatibility; moods no longer switch tracks. */
export type BgmMood =
  | "wander"
  | "anxiety"
  | "stream"
  | "summit"
  | "dusk"
  | "unity";

export function landmarkToMood(_landmarkId: number | null): BgmMood {
  return "wander";
}

export class InstrumentBgm {
  private el: HTMLAudioElement | null = null;
  private muted = false;
  private volume = 0.38;
  private started = false;
  private fadeTimer: number | null = null;

  async ensureStarted() {
    if (typeof window === "undefined") return;
    if (!this.el) {
      this.el = this.makeEl();
      this.el.src = BGM_SRC;
      this.el.load();
    }
    if (!this.started) {
      this.started = true;
      await this.playFromStart();
    } else {
      await this.resume();
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.applyVolume(this.el, muted ? 0 : this.volume, 0.25);
    if (!muted) void this.resume();
  }

  setVolume(volume: number) {
    this.volume = Math.min(1, Math.max(0, volume));
    if (!this.muted) this.applyVolume(this.el, this.volume, 0.15);
  }

  setMood(_mood: BgmMood) {
    /* single global track */
  }

  dispose() {
    if (this.fadeTimer != null) window.clearInterval(this.fadeTimer);
    this.el?.pause();
    this.el = null;
    this.started = false;
  }

  private makeEl() {
    const el = new Audio();
    el.loop = true;
    el.preload = "auto";
    el.crossOrigin = "anonymous";
    el.volume = 0;
    return el;
  }

  private async resume() {
    if (!this.el) return;
    try {
      if (this.el.paused) await this.el.play();
    } catch {
      /* need gesture */
    }
  }

  private async playFromStart() {
    if (!this.el) return;
    this.el.currentTime = 0;
    this.el.volume = 0;
    try {
      await this.el.play();
      this.applyVolume(this.el, this.muted ? 0 : this.volume, 1.4);
    } catch {
      /* autoplay blocked */
    }
  }

  private applyVolume(
    el: HTMLAudioElement | null,
    target: number,
    seconds: number,
  ) {
    if (!el) return;
    if (this.fadeTimer != null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    const start = el.volume;
    const t0 = performance.now();
    const dur = Math.max(0.05, seconds) * 1000;
    this.fadeTimer = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - t0) / dur);
      el.volume = start + (target - start) * p;
      if (p >= 1 && this.fadeTimer != null) {
        window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, 40);
  }
}

let singleton: InstrumentBgm | null = null;

export function getInstrumentBgm() {
  if (!singleton) singleton = new InstrumentBgm();
  return singleton;
}

export function getGuqinBgm() {
  return getInstrumentBgm();
}
