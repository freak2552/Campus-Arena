import { NextResponse } from "next/server";
import { setDoubtStatus } from "@/lib/student/peer/actions";
import { parseId, peerErrorResponse, readJson } from "@/lib/student/peer/http";
import { getPeerViewer } from "@/lib/student/peer/queries";
import { parseStatusChange } from "@/lib/student/peer/validation";

// POST /api/student/peer/doubts/[doubtId]/status  body: { status: "SOLVED" | "CLOSED" }
export async function POST(
  request: Request,
  { params }: { params: Promise<{ doubtId: string }> }
) {
  try {
    const viewer = await getPeerViewer();
    const doubtId = parseId((await params).doubtId);

    if (doubtId === null) {
      return NextResponse.json({ success: false, message: "Invalid doubt ID." }, { status: 400 });
    }

    const parsed = parseStatusChange(await readJson(request));
    if (!parsed.ok) {
      return NextResponse.json({ success: false, message: parsed.message }, { status: 400 });
    }

    await setDoubtStatus(viewer, doubtId, parsed.data);

    return NextResponse.json({ success: true });
  } catch (error) {
    return peerErrorResponse(error);
  }
}
