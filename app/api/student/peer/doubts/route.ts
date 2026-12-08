import { NextResponse } from "next/server";
import { createDoubt } from "@/lib/student/peer/actions";
import { peerErrorResponse, readJson } from "@/lib/student/peer/http";
import { getPeerViewer, listFeed, listMine } from "@/lib/student/peer/queries";
import { parseNewDoubt } from "@/lib/student/peer/validation";

// GET /api/student/peer/doubts?view=feed|mine
export async function GET(request: Request) {
  try {
    const viewer = await getPeerViewer();
    const view = new URL(request.url).searchParams.get("view") === "mine" ? "mine" : "feed";
    const doubts = view === "mine" ? await listMine(viewer) : await listFeed(viewer);

    return NextResponse.json({ success: true, view, doubts });
  } catch (error) {
    return peerErrorResponse(error);
  }
}

// POST /api/student/peer/doubts
export async function POST(request: Request) {
  try {
    const viewer = await getPeerViewer();
    const parsed = parseNewDoubt(await readJson(request));

    if (!parsed.ok) {
      return NextResponse.json({ success: false, message: parsed.message }, { status: 400 });
    }

    const id = await createDoubt(viewer, parsed.data);

    return NextResponse.json({ success: true, id }, { status: 201 });
  } catch (error) {
    return peerErrorResponse(error);
  }
}
