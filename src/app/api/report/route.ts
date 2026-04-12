import { NextResponse } from "next/server";
import { z } from "zod/v4";
import { getAllCameras } from "@/config/cameras";

// ── Validation ──────────────────────────────────────────────
const ReportSchema = z.object({
  cameraSlug: z.string().min(1),
  type: z.enum(["STREAM_DOWN", "POOR_QUALITY", "PRIVACY_CONCERN", "OTHER"]),
  message: z.string().max(1000).optional(),
  email: z.email().optional(),
});

// ── Simple in-memory rate limit (5 req/min per IP) ──────────
const hits = new Map<string, { count: number; reset: number }>();
const LIMIT = 5;
const WINDOW = 60_000;

function rateOk(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now >= entry.reset) {
    hits.set(ip, { count: 1, reset: now + WINDOW });
    return true;
  }
  if (entry.count >= LIMIT) return false;
  entry.count++;
  return true;
}

// ── In-memory store (swap for DB later) ─────────────────────
type Report = { id: string; slug: string; type: string; message?: string; email?: string; at: string };
const reports: Report[] = [];

// ── Handler ─────────────────────────────────────────────────
export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    if (!rateOk(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Try again in a minute." },
        { status: 429 },
      );
    }

    const body = await request.json();
    const data = ReportSchema.parse(body);

    const camera = getAllCameras().find((c) => c.slug === data.cameraSlug);
    if (!camera) {
      return NextResponse.json({ error: "Camera not found" }, { status: 404 });
    }

    const id = crypto.randomUUID();
    const report: Report = {
      id,
      slug: data.cameraSlug,
      type: data.type,
      message: data.message,
      email: data.email,
      at: new Date().toISOString(),
    };
    reports.push(report);
    console.log("[vermar] Report received:", report);

    return NextResponse.json({ success: true, reportId: id }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }
    console.error("Report creation failed:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
