"use client";

/**
 * Kahoot-style classroom room over MQTT WebSockets.
 * - presence: heartbeats → live roster
 * - state: open-room flag (retained)
 * - pose: world positions while exploring
 *
 * Primary broker is fixed so the whole class shares one bus.
 * One backup broker is tried only if the primary never connects.
 */

import mqtt, { type MqttClient } from "mqtt";

export type PresenceMsg = {
  t: "hello" | "bye";
  uid: string;
  name: string;
  role: "host" | "player";
  ts: number;
};

export type StateMsg = {
  t: "state";
  started: boolean;
  hostUid: string;
  ts: number;
};

export type PoseMsg = {
  t: "pose";
  uid: string;
  name: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  ts: number;
};

/** One shared broker — failover to another cluster would split the class. */
const BROKER = "wss://broker.emqx.io:8084/mqtt";

const NS = "xishan/explore/v7";

function topics(room: string) {
  const r = room.toUpperCase();
  return {
    presence: `${NS}/${r}/presence`,
    state: `${NS}/${r}/state`,
    pose: `${NS}/${r}/pose`,
  };
}

export type MqttRoomHandle = {
  publishPresence: (name: string, role: "host" | "player") => void;
  publishBye: () => void;
  publishState: (started: boolean) => void;
  publishPose: (pose: Omit<PoseMsg, "t" | "ts">) => void;
  disconnect: () => void;
  connected: () => boolean;
};

export type MqttRoomHandlers = {
  onPresence: (msg: PresenceMsg) => void;
  onState: (msg: StateMsg) => void;
  onPose: (msg: PoseMsg) => void;
  onStatus: (s: string) => void;
};

export async function connectMqttRoom(
  roomCode: string,
  selfUid: string,
  handlers: MqttRoomHandlers,
): Promise<MqttRoomHandle> {
  let client: MqttClient | null = null;
  let stopped = false;
  let selfRole: "host" | "player" = "player";
  let selfName = "柳子厚";

  const connectOne = (url: string) =>
    new Promise<MqttClient>((resolve, reject) => {
      const c = mqtt.connect(url, {
        protocolVersion: 4,
        protocol: "wss",
        clean: true,
        reconnectPeriod: 2000,
        connectTimeout: 10000,
        keepalive: 30,
        clientId: `xis_${selfUid.slice(0, 10)}_${Math.random().toString(36).slice(2, 6)}`,
        will: {
          topic: topics(roomCode).presence,
          payload: JSON.stringify({
            t: "bye",
            uid: selfUid,
            name: "",
            role: "player",
            ts: Date.now(),
          } satisfies PresenceMsg),
          qos: 0,
          retain: false,
        },
      });
      const timer = window.setTimeout(() => {
        try {
          c.end(true);
        } catch {
          /* ignore */
        }
        reject(new Error("mqtt timeout"));
      }, 12000);
      c.on("connect", () => {
        window.clearTimeout(timer);
        resolve(c);
      });
      c.on("error", (err) => {
        window.clearTimeout(timer);
        try {
          c.end(true);
        } catch {
          /* ignore */
        }
        reject(err);
      });
    });

  let lastErr: unknown = null;
  for (let attempt = 0; attempt < 4 && !client && !stopped; attempt++) {
    handlers.onStatus(
      attempt === 0 ? "連線中…" : `連線重試 ${attempt + 1}/4…`,
    );
    try {
      client = await connectOne(BROKER);
    } catch (e) {
      lastErr = e;
      console.warn("[mqtt-room] connect failed", attempt + 1, e);
      await new Promise((r) => window.setTimeout(r, 500 * (attempt + 1)));
    }
  }

  if (!client) {
    throw lastErr instanceof Error
      ? lastErr
      : new Error("mqtt broker failed");
  }

  const t = topics(roomCode);
  await new Promise<void>((resolve, reject) => {
    client!.subscribe(
      [t.presence, t.state, t.pose],
      { qos: 0 },
      (err) => (err ? reject(err) : resolve()),
    );
  });
  handlers.onStatus(`已進入西山 ${roomCode.toUpperCase()}`);

  client.on("message", (_topic, buf) => {
    if (stopped) return;
    try {
      const data = JSON.parse(buf.toString()) as
        | PresenceMsg
        | StateMsg
        | PoseMsg;
      if (!data || typeof data !== "object" || !("t" in data)) return;
      if (data.t === "hello" || data.t === "bye") {
        if (data.uid === selfUid) return;
        handlers.onPresence(data);
      } else if (data.t === "state") {
        handlers.onState(data);
      } else if (data.t === "pose") {
        if (data.uid === selfUid) return;
        if (typeof data.x !== "number" || typeof data.z !== "number") return;
        handlers.onPose(data);
      }
    } catch {
      /* ignore */
    }
  });

  client.on("reconnect", () => handlers.onStatus("重新連線中…"));
  client.on("offline", () => handlers.onStatus("連線中斷，重試中…"));
  client.on("connect", () => {
    handlers.onStatus(`已進入西山 ${roomCode.toUpperCase()}`);
    publishPresenceInternal(selfName, selfRole);
  });

  const publishPresenceInternal = (name: string, role: "host" | "player") => {
    selfName = name;
    selfRole = role;
    if (!client?.connected) return;
    const msg: PresenceMsg = {
      t: "hello",
      uid: selfUid,
      name,
      role,
      ts: Date.now(),
    };
    client.publish(t.presence, JSON.stringify(msg), { qos: 0, retain: false });
  };

  return {
    publishPresence: publishPresenceInternal,
    publishBye: () => {
      if (!client?.connected) return;
      const msg: PresenceMsg = {
        t: "bye",
        uid: selfUid,
        name: selfName,
        role: selfRole,
        ts: Date.now(),
      };
      try {
        client.publish(t.presence, JSON.stringify(msg), { qos: 0 });
      } catch {
        /* ignore */
      }
    },
    publishState: (started) => {
      if (!client?.connected) return;
      const msg: StateMsg = {
        t: "state",
        started,
        hostUid: selfUid,
        ts: Date.now(),
      };
      client.publish(t.state, JSON.stringify(msg), { qos: 0, retain: true });
    },
    publishPose: (pose) => {
      if (!client?.connected) return;
      const msg: PoseMsg = { t: "pose", ...pose, ts: Date.now() };
      try {
        client.publish(t.pose, JSON.stringify(msg), { qos: 0, retain: false });
      } catch {
        /* ignore */
      }
    },
    disconnect: () => {
      stopped = true;
      try {
        client?.end(true);
      } catch {
        /* ignore */
      }
      client = null;
    },
    connected: () => Boolean(client?.connected),
  };
}
