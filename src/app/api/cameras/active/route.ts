import { NextResponse } from "next/server";
import { getActiveCamera } from "@/config/cameras";

/**
 * GET /api/cameras/active
 *
 * Returns the first active camera (the one the homepage renders).
 * This is the endpoint clients should use to get/refresh the current stream.
 */
export function GET() {
  const camera = getActiveCamera();

  if (!camera) {
    return NextResponse.json(
      { error: "No active camera" },
      { status: 404 },
    );
  }

  return NextResponse.json(camera);
}
