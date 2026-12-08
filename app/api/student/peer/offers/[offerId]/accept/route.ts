import { NextResponse } from "next/server";
import { acceptOffer } from "@/lib/student/peer/actions";
import { parseId, peerErrorResponse } from "@/lib/student/peer/http";
import { getPeerViewer } from "@/lib/student/peer/queries";

// POST /api/student/peer/offers/[offerId]/accept
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ offerId: string }> }
) {
  try {
    const viewer = await getPeerViewer();
    const offerId = parseId((await params).offerId);

    if (offerId === null) {
      return NextResponse.json({ success: false, message: "Invalid offer ID." }, { status: 400 });
    }

    await acceptOffer(viewer, offerId);

    return NextResponse.json({ success: true });
  } catch (error) {
    return peerErrorResponse(error);
  }
}
