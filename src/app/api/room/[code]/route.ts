import { NextResponse } from "next/server";
import {
  publishMember,
  publishPose,
  roomSnapshot,
} from "@/lib/room-bus";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ code: string }> };

function cleanCode(raw: string) {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

export async function GET(_req: Request, ctx: Ctx) {
  const { code: raw } = await ctx.params;
  const code = cleanCode(raw);
  if (code.length < 4) {
    return NextResponse.json({ error: "bad room" }, { status: 400 });
  }
  try {
    const snap = await roomSnapshot(code);
    return NextResponse.json({
      room: code,
      members: snap.members,
      poses: snap.poses,
      ts: Date.now(),
    });
  } catch (e) {
    console.warn("[api/room] snapshot failed", e);
    return NextResponse.json(
      { error: "room sync unavailable", members: [], poses: [] },
      { status: 503 },
    );
  }
}

export async function POST(req: Request, ctx: Ctx) {
  const { code: raw } = await ctx.params;
  const code = cleanCode(raw);
  if (code.length < 4) {
    return NextResponse.json({ error: "bad room" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  const uid = String(body.uid || "").slice(0, 32);
  if (!uid) {
    return NextResponse.json({ error: "uid required" }, { status: 400 });
  }

  try {
    const type = String(body.type || "pose");
    if (type === "bye") {
      await publishMember(code, {
        uid,
        name: "",
        role: "player",
        updatedAt: Date.now(),
        bye: true,
      });
    } else if (type === "hello" || type === "presence") {
      await publishMember(code, {
        uid,
        name: String(body.name || "同遊書生").slice(0, 24),
        role: body.role === "host" ? "host" : "player",
        updatedAt: Date.now(),
      });
    }

    if (type === "pose" || type === "hello" || type === "presence") {
      if (typeof body.x === "number" && typeof body.z === "number") {
        await publishPose(code, {
          uid,
          name: String(body.name || "同遊書生").slice(0, 24),
          x: body.x,
          y: typeof body.y === "number" ? body.y : 0,
          z: body.z,
          yaw: typeof body.yaw === "number" ? body.yaw : 0,
          updatedAt: Date.now(),
        });
      }
    }

    const snap = await roomSnapshot(code);
    return NextResponse.json({
      ok: true,
      room: code,
      members: snap.members,
      poses: snap.poses,
      ts: Date.now(),
    });
  } catch (e) {
    console.warn("[api/room] publish failed", e);
    return NextResponse.json({ error: "publish failed" }, { status: 503 });
  }
}
