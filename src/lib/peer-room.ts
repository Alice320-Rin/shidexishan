"use client";

/**
 * PeerJS star-topology room: one host peer id derived from room code,
 * others connect as clients. Uses PeerJS cloud signaling over WSS/443 —
 * usually more reliable than public BitTorrent/Nostr trackers in schools.
 */

import { Peer, type DataConnection, type PeerJSOption } from "peerjs";

export type PoseMsg = {
  t: "pose";
  uid: string;
  name: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
};

export type HelloMsg = {
  t: "hello";
  uid: string;
  name: string;
};

export type PeerMsg = PoseMsg | HelloMsg;

type Handlers = {
  onRemote: (msg: PoseMsg, fromPeerId: string) => void;
  onStatus: (s: string) => void;
  onPeerCount: (n: number) => void;
};

const ICE: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  {
    urls: [
      "turn:openrelay.metered.ca:80",
      "turn:openrelay.metered.ca:443",
      "turn:openrelay.metered.ca:443?transport=tcp",
    ],
    username: "openrelayproject",
    credential: "openrelayproject",
  },
];

function hostIdForRoom(roomCode: string) {
  // PeerJS ids: letters/numbers; keep short & stable
  return `xisv4${roomCode.toLowerCase()}`;
}

function peerOptions(): PeerJSOption {
  return {
    debug: 0,
    secure: true,
    config: { iceServers: ICE },
  };
}

function openPeer(peer: Peer): Promise<string> {
  return new Promise((resolve, reject) => {
    const fail = (err: unknown) => {
      cleanup();
      reject(err);
    };
    const ok = (id: string) => {
      cleanup();
      resolve(id);
    };
    const cleanup = () => {
      peer.off("open", ok);
      peer.off("error", fail);
    };
    if (peer.id && peer.open) {
      resolve(peer.id);
      return;
    }
    peer.on("open", ok);
    peer.on("error", fail);
  });
}

export type PeerRoomHandle = {
  broadcast: (msg: PeerMsg) => void;
  destroy: () => void;
  role: "host" | "client";
};

/**
 * Join a PeerJS room. Resolves once local peer is open (host or client).
 */
export async function joinPeerRoom(
  roomCode: string,
  selfUid: string,
  handlers: Handlers,
): Promise<PeerRoomHandle> {
  const hostId = hostIdForRoom(roomCode);
  let destroyed = false;
  let role: "host" | "client" = "client";
  let peer: Peer | null = null;
  const conns = new Map<string, DataConnection>();

  const refreshCount = () => {
    handlers.onPeerCount(conns.size);
  };

  const wireConn = (conn: DataConnection) => {
    const pid = conn.peer;
    conns.set(pid, conn);
    refreshCount();

    conn.on("data", (raw) => {
      if (destroyed) return;
      const data = raw as PeerMsg;
      if (!data || typeof data !== "object") return;
      if (data.t === "pose") {
        if (data.uid === selfUid) return;
        handlers.onRemote(data, pid);
        // Host relays poses to other clients (star topology)
        if (role === "host") {
          for (const [id, c] of conns) {
            if (id === pid || !c.open) continue;
            try {
              c.send(data);
            } catch {
              /* ignore */
            }
          }
        }
      }
    });

    conn.on("close", () => {
      conns.delete(pid);
      refreshCount();
    });

    conn.on("error", () => {
      conns.delete(pid);
      refreshCount();
    });
  };

  const broadcast = (msg: PeerMsg) => {
    for (const c of conns.values()) {
      if (!c.open) continue;
      try {
        c.send(msg);
      } catch {
        /* ignore */
      }
    }
  };

  const destroy = () => {
    destroyed = true;
    for (const c of conns.values()) {
      try {
        c.close();
      } catch {
        /* ignore */
      }
    }
    conns.clear();
    try {
      peer?.destroy();
    } catch {
      /* ignore */
    }
    peer = null;
  };

  const becomeHost = async (): Promise<PeerRoomHandle> => {
    role = "host";
    handlers.onStatus("擔任房主，等待同遊連入…");
    peer = new Peer(hostId, peerOptions());
    try {
      await openPeer(peer);
    } catch (err) {
      const e = err as { type?: string };
      if (e?.type === "unavailable-id" || String(err).includes("taken")) {
        // Race lost — join as client
        try {
          peer.destroy();
        } catch {
          /* ignore */
        }
        return becomeClient();
      }
      throw err;
    }

    peer.on("connection", (conn) => {
      conn.on("open", () => {
        wireConn(conn);
        handlers.onStatus(`同遊連線中（房主）· ${conns.size} 人`);
      });
    });

    peer.on("error", (err) => {
      console.warn("[peerjs host]", err);
    });

    handlers.onStatus("等待同遊中…");
    return { broadcast, destroy, role };
  };

  const becomeClient = async (): Promise<PeerRoomHandle> => {
    role = "client";
    handlers.onStatus("正在加入房主…");
    peer = new Peer(peerOptions());
    await openPeer(peer);

    await new Promise<void>((resolve, reject) => {
      const conn = peer!.connect(hostId, { reliable: true });
      const timer = window.setTimeout(() => {
        reject(new Error("connect timeout"));
      }, 12000);

      conn.on("open", () => {
        window.clearTimeout(timer);
        wireConn(conn);
        handlers.onStatus("已連上房主，同步同遊中…");
        resolve();
      });
      conn.on("error", (err) => {
        window.clearTimeout(timer);
        reject(err);
      });
    });

    peer.on("error", (err) => {
      console.warn("[peerjs client]", err);
    });

    return { broadcast, destroy, role };
  };

  // Prefer connecting as client first (room already has a host).
  // If host missing, become host.
  try {
    handlers.onStatus("尋找房間房主…");
    const clientPeer = new Peer(peerOptions());
    peer = clientPeer;
    await openPeer(clientPeer);

    const connected = await new Promise<boolean>((resolve) => {
      const conn = clientPeer.connect(hostId, { reliable: true });
      const timer = window.setTimeout(() => {
        try {
          conn.close();
        } catch {
          /* ignore */
        }
        resolve(false);
      }, 4000);

      conn.on("open", () => {
        window.clearTimeout(timer);
        role = "client";
        wireConn(conn);
        handlers.onStatus("已連上房主，同步同遊中…");
        resolve(true);
      });
      conn.on("error", () => {
        window.clearTimeout(timer);
        resolve(false);
      });
    });

    if (connected) {
      return { broadcast, destroy, role: "client" };
    }

    // Host not available — tear down and become host
    try {
      clientPeer.destroy();
    } catch {
      /* ignore */
    }
    peer = null;
    return becomeHost();
  } catch (e) {
    console.warn("[peerjs] client path failed, trying host", e);
    try {
      peer?.destroy();
    } catch {
      /* ignore */
    }
    peer = null;
    return becomeHost();
  }
}
