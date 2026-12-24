import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  providerAdapter,
  ProviderNotConfiguredError,
  NOT_CONFIGURED_BODY,
} from "@/lib/providers/adapter";

// Interactive Instructor endpoint (server-side adapter only).
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  let body: { question?: string; context?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (!body.question || typeof body.question !== "string") {
    return NextResponse.json({ error: "validation" }, { status: 400 });
  }
  try {
    const result = await providerAdapter.tutor({
      question: body.question,
      context: body.context,
    });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof ProviderNotConfiguredError) {
      return NextResponse.json(NOT_CONFIGURED_BODY, { status: 503 });
    }
    throw err;
  }
}
