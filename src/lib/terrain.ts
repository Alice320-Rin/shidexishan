/** Shared height function for terrain + player footing.
 *  Peak at ~(8,-18). Foothills toward +Z carry 尺寸千里 relief:
 *  高下之勢 · 深谷窪然 · 若垤若穴 · 攢蹙累積 · 莫得遁隱.
 */
export function terrainHeight(x: number, z: number): number {
  const ridge =
    Math.sin(x * 0.045) * 2.0 +
    Math.cos(z * 0.038) * 1.4 +
    Math.sin((x + z) * 0.03) * 0.9;

  // 西山絕頂 — gentle hill (小山丘), still world-high but not a steep platform
  const dx = x - 8;
  const dz = z + 18;
  const d2 = dx * dx + dz * dz;
  // Broad soft dome — walkable slope, highest at landmark 3
  const peakHill =
    Math.exp(-d2 / 95) * 8.6 + Math.exp(-d2 / 220) * 2.8;

  // Mild southern approach
  const approach =
    Math.exp(-((x - 5) ** 2 + (z + 8) ** 2) / 80) * 1.4 +
    Math.exp(-((x - 12) ** 2 + (z + 10) ** 2) / 75) * 1.0;

  // Keep south vista open (don't let mid-hills overtop the peak)
  const vistaCarve =
    z > -15 && z < 6
      ? -Math.exp(-((x - 8) ** 2 / 60 + (z + 5) ** 2 / 80)) * 2.2
      : 0;

  // 染溪 valley corridor — longer trough, mild so banks stay walkable
  const ranxi =
    -Math.exp(-((x + 7) ** 2 / 32 + (z - 6) ** 2 / 110)) * 1.15 -
    Math.exp(-((x + 4) ** 2 / 28 + (z - 0) ** 2 / 90)) * 0.75;

  const streamBank =
    Math.exp(-((x + 6) ** 2 / 18 + (z - 3) ** 2 / 40)) * 2.2;

  // Side hills for dusk / unity — lower than peak, gentle
  const duskShelf =
    Math.exp(-((x - 18) ** 2 / 28 + (z + 12) ** 2 / 26)) * 2.8;
  const unityShelf =
    Math.exp(-((x + 2) ** 2 / 30 + (z + 24) ** 2 / 28)) * 3.2;

  // Small pad for the thatched hut (west of path)
  const villagePad =
    Math.exp(-((x + 20) ** 2 / 14 + (z - 15) ** 2 / 12)) * 2.4;

  // Soft falloff: dramatic relief mainly in foothill band (z > -2),
  // but spare the village pad and stream banks
  const foothillMask = 1 / (1 + Math.exp(-(z + 1) * 0.35));
  const villageSpare =
    1 - Math.exp(-((x + 20) ** 2 / 12 + (z - 15) ** 2 / 10)) * 0.9;

  // ===== 山下：高下之勢 · 尺寸千里 =====
  // Broad deep valleys (窪然 / 深谷大空) — elongated basins
  const deepValleyA =
    -Math.exp(-((x - 2) ** 2 / 16 + (z - 11) ** 2 / 34)) * 5.0;
  const deepValleyB =
    -Math.exp(-((x + 12) ** 2 / 20 + (z - 9) ** 2 / 38)) * 4.4;
  const deepValleyC =
    -Math.exp(-((x - 14) ** 2 / 14 + (z - 15) ** 2 / 28)) * 4.6;
  const deepValleyD =
    -Math.exp(-((x + 3) ** 2 / 24 + (z - 20) ** 2 / 20)) * 4.0;

  // Narrow gorge walls between basins (山谷深凹)
  const gorgeWall =
    Math.exp(-((x - 6) ** 2 / 6 + (z - 12) ** 2 / 55)) * 2.4 +
    Math.exp(-((x + 7) ** 2 / 5 + (z - 14) ** 2 / 48)) * 2.1;

  // Rolling mid hills so the plain isn't flat
  const undulate =
    Math.sin(x * 0.22) * Math.cos(z * 0.18) * 1.35 +
    Math.sin(x * 0.51 + z * 0.33) * 0.7 +
    Math.cos(x * 0.38 - z * 0.27) * 0.45;

  // 若垤 — clustered ant-mound bumps (蟻封緊迫族聚)
  let mounds = 0;
  const moundSeeds: [number, number, number, number][] = [
    [0, 12, 0.85, 1.55],
    [3, 9, 0.65, 1.25],
    [5, 14, 0.95, 1.7],
    [-2, 15, 0.6, 1.15],
    [8, 11, 0.75, 1.4],
    [10, 16, 0.5, 1.05],
    [-8, 11, 0.8, 1.35],
    [-10, 15, 0.55, 1.0],
    [1, 18, 0.7, 1.3],
    [6, 8, 0.45, 0.95],
    [-4, 8, 0.65, 1.2],
    [12, 10, 0.6, 1.15],
    [-14, 10, 0.65, 1.25],
    [4, 20, 0.5, 1.0],
    [-6, 19, 0.55, 1.1],
    [2, 13.5, 0.4, 0.85],
    [-1, 10, 0.42, 0.9],
    [7, 13, 0.48, 1.0],
    [-9, 13, 0.45, 0.95],
    [11, 13, 0.5, 1.05],
    [-12, 17, 0.55, 1.1],
    [9, 19, 0.48, 0.98],
  ];
  for (const [mx, mz, r, h] of moundSeeds) {
    const d2 = (x - mx) ** 2 + (z - mz) ** 2;
    // Steeper crown so 垤 reads as ant-heap, not soft hill
    mounds += Math.exp(-d2 / (r * r * 3.2)) * h;
  }

  // 若穴 — pit-like hollows / cave mouths (洞穴感)
  let pits = 0;
  const pitSeeds: [number, number, number, number][] = [
    [1, 11, 1.05, 2.0],
    [-5, 13, 0.9, 1.7],
    [7, 15, 0.8, 1.5],
    [-11, 9, 1.0, 1.8],
    [9, 9, 0.75, 1.35],
    [3, 17, 0.9, 1.6],
    [-1, 7, 0.7, 1.25],
    [5, 11.5, 0.65, 1.2],
    [-7, 16, 0.85, 1.45],
    [13, 14, 0.8, 1.4],
  ];
  for (const [px, pz, r, h] of pitSeeds) {
    const d2 = (x - px) ** 2 + (z - pz) ** 2;
    // Sharp bowl so caves read as deep recesses
    pits -= Math.exp(-d2 / (r * r * 2.1)) * h;
  }

  // Path dip near trail
  const pathDip =
    -Math.exp(-((x * 0.55 + z * 0.4 + 1) ** 2) / 50) * 0.35;

  const foothillRelief =
    (deepValleyA +
      deepValleyB +
      deepValleyC +
      deepValleyD +
      gorgeWall +
      undulate * 0.95 +
      mounds +
      pits) *
    foothillMask *
    villageSpare;

  return Math.max(
    -1.8,
    ridge +
      peakHill +
      approach +
      vistaCarve +
      ranxi +
      villagePad +
      streamBank +
      duskShelf +
      unityShelf +
      pathDip +
      foothillRelief,
  );
}

/** Explicit 垤 / 穴 seed positions for scenery meshes (match terrain). */
export const DIE_MOUNDS: [number, number, number, number][] = [
  [0, 12, 0.85, 1.55],
  [3, 9, 0.65, 1.25],
  [5, 14, 0.95, 1.7],
  [-2, 15, 0.6, 1.15],
  [8, 11, 0.75, 1.4],
  [10, 16, 0.5, 1.05],
  [-8, 11, 0.8, 1.35],
  [-10, 15, 0.55, 1.0],
  [1, 18, 0.7, 1.3],
  [6, 8, 0.45, 0.95],
  [-4, 8, 0.65, 1.2],
  [12, 10, 0.6, 1.15],
  [-14, 10, 0.65, 1.25],
  [4, 20, 0.5, 1.0],
  [-6, 19, 0.55, 1.1],
  [2, 13.5, 0.4, 0.85],
  [-1, 10, 0.42, 0.9],
  [7, 13, 0.48, 1.0],
  [-9, 13, 0.45, 0.95],
  [11, 13, 0.5, 1.05],
  [-12, 17, 0.55, 1.1],
  [9, 19, 0.48, 0.98],
];

export const XUE_PITS: [number, number, number, number][] = [
  [1, 11, 1.05, 2.0],
  [-5, 13, 0.9, 1.7],
  [7, 15, 0.8, 1.5],
  [-11, 9, 1.0, 1.8],
  [9, 9, 0.75, 1.35],
  [3, 17, 0.9, 1.6],
  [-1, 7, 0.7, 1.25],
  [5, 11.5, 0.65, 1.2],
  [-7, 16, 0.85, 1.45],
  [13, 14, 0.8, 1.4],
];

export function clampToPlayable(x: number, z: number): [number, number] {
  const limit = 42;
  return [
    Math.max(-limit, Math.min(limit, x)),
    Math.max(-limit, Math.min(limit, z)),
  ];
}

export const WORLD_HALF = 42;
