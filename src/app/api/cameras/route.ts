import { NextResponse } from "next/server";
import { getAllCameras } from "@/config/cameras";

/**
 * GET /api/cameras
 *
 * Returns all cameras sorted by displayOrder.
 */
export function GET() {
  return NextResponse.json(getAllCameras());
}
