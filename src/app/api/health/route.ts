import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";

export async function GET(): Promise<NextResponse> {
  const env = getEnv();
  return NextResponse.json({
    status: "ok",
    storageMode: env.CRM_STORAGE_MODE,
    timestamp: new Date().toISOString(),
  });
}
