import { NextRequest, NextResponse } from "next/server";
import { handlers } from "@/auth";

export async function GET(req: NextRequest) {
  try {
    return await handlers.GET(req);
  } catch (err) {
    console.error("Auth GET error:", err);
    return NextResponse.json(
      {
        error: "Auth GET failed",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    return await handlers.POST(req);
  } catch (err) {
    console.error("Auth POST error:", err);
    return NextResponse.json(
      {
        error: "Auth POST failed",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  }
}
