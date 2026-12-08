import { NextResponse } from "next/server";
import { peerErrorResponse } from "@/lib/student/peer/http";
import { getPeerViewer, getXpSummary } from "@/lib/student/peer/queries";

// GET /api/student/peer/me -> XP, level and contribution stats
export async function GET() {
  try {
    const viewer = await getPeerViewer();
    const summary = await getXpSummary(viewer.userId);

    return NextResponse.json({ success: true, summary });
  } catch (error) {
    return peerErrorResponse(error);
  }
}
