import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  providerAdapter,
  ProviderNotConfiguredError,
  NOT_CONFIGURED_BODY,
} from "@/lib/providers/adapter";

// Translation endpoint (server-side adapter only).
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  let body: { text?: string; from?: string; to?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (!body.text || !body.from || !body.to) {
    return NextResponse.json({ error: "validation" }, { status: 400 });
  }
  try {
    const result = await providerAdapter.translate({
      text: body.text,
      from: body.from,
      to: body.to,
    });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof ProviderNotConfiguredError) {
      return NextResponse.json(NOT_CONFIGURED_BODY, { status: 503 });
    }
    throw err;
  }
}
