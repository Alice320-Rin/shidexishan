import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow Cursor port-forward / preview hosts to load Next.js dev assets
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "*.cursor.sh",
    "*.cursor.com",
    "*.trycloudflare.com",
  ],
  serverExternalPackages: ["mqtt"],
  transpilePackages: [
    "trystero",
    "@trystero-p2p/torrent",
    "@trystero-p2p/mqtt",
    "@trystero-p2p/core",
    "@trystero-p2p/nostr",
    "peerjs",
  ],
};

export default nextConfig;
