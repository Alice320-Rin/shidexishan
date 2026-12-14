import mqtt, { type MqttClient } from "mqtt";

/**
 * Server-side MQTT room bus.
 * Browsers talk HTTPS to our API; the server bridges to EMQX.
 * This avoids school firewalls blocking broker WebSockets.
 */

export type RoomMemberDto = {
  uid: string;
  name: string;
  role: "host" | "player";
  color?: string;
  updatedAt: number;
};

export type RoomPoseDto = {
  uid: string;
  name: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  updatedAt: number;
};

type RoomCache = {
  members: Map<string, RoomMemberDto>;
  poses: Map<string, RoomPoseDto>;
};

const NS = "xishan/explore/v8";
const BROKER = "wss://broker.emqx.io:8084/mqtt";

declare global {
  // eslint-disable-next-line no-var
  var __xishanRoomBus:
    | {
        client: MqttClient | null;
        connecting: Promise<MqttClient> | null;
        rooms: Map<string, RoomCache>;
        subscribed: Set<string>;
      }
    | undefined;
}

function bus() {
  if (!globalThis.__xishanRoomBus) {
    globalThis.__xishanRoomBus = {
      client: null,
      connecting: null,
      rooms: new Map(),
      subscribed: new Set(),
    };
  }
  return globalThis.__xishanRoomBus;
}

function roomCache(code: string): RoomCache {
  const b = bus();
  const key = code.toUpperCase();
  let c = b.rooms.get(key);
  if (!c) {
    c = { members: new Map(), poses: new Map() };
    b.rooms.set(key, c);
  }
  return c;
}

function topics(room: string) {
  const r = room.toUpperCase();
  return {
    presence: `${NS}/${r}/p/#`,
    presenceOne: (uid: string) => `${NS}/${r}/p/${uid}`,
    pose: `${NS}/${r}/pose`,
    sync: `${NS}/${r}/sync`,
  };
}

async function ensureClient(): Promise<MqttClient> {
  const b = bus();
  if (b.client?.connected) return b.client;
  if (b.connecting) return b.connecting;

  b.connecting = new Promise<MqttClient>((resolve, reject) => {
    const c = mqtt.connect(BROKER, {
      protocolVersion: 4,
      clean: true,
      reconnectPeriod: 2000,
      connectTimeout: 10000,
      clientId: `xis_srv_${Math.random().toString(36).slice(2, 10)}`,
    });
    const timer = setTimeout(() => {
      try {
        c.end(true);
      } catch {
        /* ignore */
      }
      b.connecting = null;
      reject(new Error("mqtt timeout"));
    }, 12000);
    c.on("connect", () => {
      clearTimeout(timer);
      b.client = c;
      b.connecting = null;
      resolve(c);
    });
    c.on("error", (err) => {
      clearTimeout(timer);
      b.connecting = null;
      reject(err);
    });
    c.on("message", (topic, buf) => {
      try {
        handleIncoming(topic, buf.toString());
      } catch {
        /* ignore */
      }
    });
  });

  return b.connecting;
}

function handleIncoming(topic: string, raw: string) {
  const parts = topic.split("/");
  // xishan/explore/v8/{ROOM}/p/{uid} or .../pose
  if (parts.length < 5) return;
  const room = parts[3]?.toUpperCase();
  if (!room) return;
  const kind = parts[4];
  const cache = roomCache(room);
  const data = JSON.parse(raw) as Record<string, unknown>;

  if (kind === "p" && parts[5]) {
    const uid = parts[5];
    if (data.t === "bye" || data.gone) {
      cache.members.delete(uid);
      cache.poses.delete(uid);
      return;
    }
    cache.members.set(uid, {
      uid,
      name: String(data.name || "同遊書生"),
      role: data.role === "host" ? "host" : "player",
      updatedAt: Number(data.ts || Date.now()),
    });
    return;
  }

  if (kind === "pose") {
    const uid = String(data.uid || "");
    if (!uid) return;
    if (typeof data.x !== "number" || typeof data.z !== "number") return;
    cache.poses.set(uid, {
      uid,
      name: String(data.name || "同遊書生"),
      x: data.x,
      y: typeof data.y === "number" ? data.y : 0,
      z: data.z,
      yaw: typeof data.yaw === "number" ? data.yaw : 0,
      updatedAt: Number(data.ts || Date.now()),
    });
    // Pose also refreshes membership
    const prev = cache.members.get(uid);
    cache.members.set(uid, {
      uid,
      name: String(data.name || prev?.name || "同遊書生"),
      role: prev?.role === "host" ? "host" : "player",
      updatedAt: Date.now(),
    });
  }
}

async function ensureRoomSub(room: string) {
  const b = bus();
  const key = room.toUpperCase();
  const c = await ensureClient();
  if (b.subscribed.has(key)) return;
  const t = topics(key);
  await new Promise<void>((resolve, reject) => {
    c.subscribe([t.presence, t.pose, t.sync], { qos: 0 }, (err) =>
      err ? reject(err) : resolve(),
    );
  });
  b.subscribed.add(key);
  // Allow retained presence to arrive
  await new Promise((r) => setTimeout(r, 350));
}

function prune(cache: RoomCache, olderThanMs: number) {
  const now = Date.now();
  for (const [uid, m] of cache.members) {
    if (now - m.updatedAt > olderThanMs) {
      cache.members.delete(uid);
      cache.poses.delete(uid);
    }
  }
  for (const [uid, p] of cache.poses) {
    if (now - p.updatedAt > olderThanMs) cache.poses.delete(uid);
  }
}

export async function roomSnapshot(room: string) {
  await ensureRoomSub(room);
  const cache = roomCache(room);
  prune(cache, 20000);
  return {
    members: [...cache.members.values()],
    poses: [...cache.poses.values()],
  };
}

export async function publishMember(
  room: string,
  member: RoomMemberDto & { bye?: boolean },
) {
  const c = await ensureClient();
  await ensureRoomSub(room);
  const t = topics(room);
  const topic = t.presenceOne(member.uid);
  if (member.bye) {
    const payload = JSON.stringify({
      t: "bye",
      gone: true,
      uid: member.uid,
      ts: Date.now(),
    });
    c.publish(topic, payload, { qos: 0, retain: true });
    roomCache(room).members.delete(member.uid);
    roomCache(room).poses.delete(member.uid);
    return;
  }
  const payload = JSON.stringify({
    t: "hello",
    uid: member.uid,
    name: member.name,
    role: member.role,
    ts: Date.now(),
  });
  c.publish(topic, payload, { qos: 0, retain: true });
  roomCache(room).members.set(member.uid, {
    ...member,
    updatedAt: Date.now(),
  });
}

export async function publishPose(room: string, pose: RoomPoseDto) {
  const c = await ensureClient();
  await ensureRoomSub(room);
  const t = topics(room);
  const payload = JSON.stringify({
    t: "pose",
    uid: pose.uid,
    name: pose.name,
    x: pose.x,
    y: pose.y,
    z: pose.z,
    yaw: pose.yaw,
    ts: Date.now(),
  });
  c.publish(t.pose, payload, { qos: 0, retain: false });
  const cache = roomCache(room);
  cache.poses.set(pose.uid, { ...pose, updatedAt: Date.now() });
  const prev = cache.members.get(pose.uid);
  cache.members.set(pose.uid, {
    uid: pose.uid,
    name: pose.name || prev?.name || "同遊書生",
    role: prev?.role === "host" ? "host" : "player",
    updatedAt: Date.now(),
  });
}
