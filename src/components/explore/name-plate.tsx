"use client";

import { Html } from "@react-three/drei";

type NamePlateProps = {
  name: string;
  accent?: string;
  /** Slightly emphasize local player label */
  self?: boolean;
};

/** Floating name tag above a scholar avatar — always readable for 分辨同遊. */
export function NamePlate({
  name,
  accent = "#7d9b78",
  self = false,
}: NamePlateProps) {
  const label = (name || "遊山書生").trim().slice(0, 12);
  return (
    <Html
      center
      distanceFactor={22}
      position={[0, self ? 2.15 : 1.95, 0]}
      style={{ pointerEvents: "none", userSelect: "none" }}
      zIndexRange={[20, 0]}
      occlude={false}
      sprite
    >
      <div
        style={{
          background: self ? "rgba(26,51,40,0.92)" : "rgba(28,42,38,0.9)",
          color: "#fbfefc",
          padding: self ? "4px 12px" : "3px 10px",
          borderRadius: 4,
          fontSize: self ? 13 : 12,
          fontWeight: 600,
          letterSpacing: "0.1em",
          whiteSpace: "nowrap",
          fontFamily: '"Noto Serif TC", "Songti TC", serif',
          borderLeft: `3px solid ${accent}`,
          boxShadow: "0 2px 8px rgba(0,0,0,0.28)",
          textShadow: "0 1px 0 rgba(0,0,0,0.35)",
          transform: "translateZ(0)",
        }}
      >
        {label}
        {self ? "（你）" : ""}
      </div>
    </Html>
  );
}
