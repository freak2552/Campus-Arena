import { NextResponse } from "next/server";
import { parseId, peerErrorResponse } from "@/lib/student/peer/http";
import { getDoubtDetail, getPeerViewer } from "@/lib/student/peer/queries";

// GET /api/student/peer/doubts/[doubtId]
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ doubtId: string }> }
) {
  try {
    const viewer = await getPeerViewer();
    const doubtId = parseId((await params).doubtId);

    if (doubtId === null) {
      return NextResponse.json({ success: false, message: "Invalid doubt ID." }, { status: 400 });
    }

    const doubt = await getDoubtDetail(viewer, doubtId);

    return NextResponse.json({ success: true, doubt });
  } catch (error) {
    return peerErrorResponse(error);
  }
}
