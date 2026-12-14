"use client";

/**
 * Classroom-friendly presence over public MQTT WebSockets.
 * Poses travel as MQTT messages — no WebRTC/NAT hole-punching required.
 */

import mqtt, { type MqttClient } from "mqtt";

export type PosePayload = {
  uid: string;
  name: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  ts: number;
};

const BROKERS = [
  "wss://broker.emqx.io:8084/mqtt",
  "wss://broker-cn.emqx.io:8084/mqtt",
  "wss://test.mosquitto.org:8081/mqtt",
];

function topicFor(roomCode: string) {
  return `xishan/explore/v5/${roomCode.toUpperCase()}/pose`;
}

export type MqttPresenceHandle = {
  publish: (pose: Omit<PosePayload, "ts">) => void;
  disconnect: () => void;
};

export async function connectMqttPresence(
  roomCode: string,
  selfUid: string,
  onRemote: (pose: PosePayload) => void,
  onStatus: (s: string) => void,
): Promise<MqttPresenceHandle> {
  let client: MqttClient | null = null;
  let brokerIndex = 0;
  let stopped = false;

  const connectOne = (url: string) =>
    new Promise<MqttClient>((resolve, reject) => {
      const c = mqtt.connect(url, {
        protocolVersion: 4,
        clean: true,
        reconnectPeriod: 2000,
        connectTimeout: 8000,
        clientId: `xis_${selfUid.slice(0, 12)}_${Math.random().toString(36).slice(2, 7)}`,
      });
      const t = window.setTimeout(() => {
        try {
          c.end(true);
        } catch {
          /* ignore */
        }
        reject(new Error("mqtt timeout"));
      }, 9000);
      c.on("connect", () => {
        window.clearTimeout(t);
        resolve(c);
      });
      c.on("error", (err) => {
        window.clearTimeout(t);
        reject(err);
      });
    });

  while (!client && brokerIndex < BROKERS.length && !stopped) {
    const url = BROKERS[brokerIndex]!;
    onStatus(`MQTT 連線中（${brokerIndex + 1}/${BROKERS.length}）…`);
    try {
      client = await connectOne(url);
      // status set after subscribe below
    } catch (e) {
      console.warn("[mqtt-presence] broker failed", url, e);
      brokerIndex += 1;
    }
  }

  if (!client) {
    throw new Error("all mqtt brokers failed");
  }

  const topic = topicFor(roomCode);
  await new Promise<void>((resolve, reject) => {
    client!.subscribe(topic, { qos: 0 }, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
  onStatus(`MQTT 已連線，房間 ${roomCode}`);

  client.on("message", (_topic, buf) => {
    if (stopped) return;
    try {
      const data = JSON.parse(buf.toString()) as PosePayload;
      if (!data?.uid || data.uid === selfUid) return;
      if (typeof data.x !== "number" || typeof data.z !== "number") return;
      onRemote(data);
    } catch {
      /* ignore bad payloads */
    }
  });

  client.on("reconnect", () => onStatus("MQTT 重新連線中…"));
  client.on("offline", () => onStatus("MQTT 離線，重試中…"));
  client.on("connect", () => onStatus(`MQTT 已連線，房間 ${roomCode}`));

  return {
    publish: (pose) => {
      if (!client || !client.connected) return;
      const payload: PosePayload = { ...pose, ts: Date.now() };
      try {
        client.publish(topic, JSON.stringify(payload), { qos: 0, retain: false });
      } catch (e) {
        console.warn("[mqtt-presence] publish failed", e);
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
  };
}
