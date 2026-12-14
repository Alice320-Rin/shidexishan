"use client";

import { useEffect, useState } from "react";
import { ExploreExperience } from "@/components/explore/explore-experience";

export default function ExplorePage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#d8efe8] text-[#1f4d41]">
        <p className="font-[family-name:var(--font-display)] text-2xl tracking-[0.2em]">
          西山雲霧散開中…
        </p>
      </div>
    );
  }

  return <ExploreExperience />;
}
