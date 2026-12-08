// Small helpers shared by the Peer-to-Peer API routes.

import { NextResponse } from "next/server";
import { studentErrorResponse } from "@/lib/student/courses";
import { PeerError } from "./rules";

/** Turns any error from a Peer-to-Peer route into a JSON response. */
export function peerErrorResponse(error: unknown): NextResponse {
  if (error instanceof PeerError) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.status }
    );
  }

  const studentResponse = studentErrorResponse(error);
  if (studentResponse) return studentResponse;

  console.error("Peer-to-peer error:", error);

  return NextResponse.json(
    { success: false, message: "Something went wrong." },
    { status: 500 }
  );
}

/** Reads a numeric ID from a route segment. Returns null when it is not a positive integer. */
export function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Reads the JSON body, or null when the body is missing or not valid JSON. */
export async function readJson(request: Request): Promise<unknown> {
  return request.json().catch(() => null);
}
