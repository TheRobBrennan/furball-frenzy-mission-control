import { connection, NextResponse } from "next/server";
import { releases } from "@/lib/releases";
import { getVersionInfo } from "@/lib/version";

// Asked by open tabs to learn whether a newer version has been deployed. A file here wins over the /api rewrite.
export async function GET() {
  await connection();
  return NextResponse.json({ version: getVersionInfo().version, releases: releases.slice(0, 20) }, { headers: { "Cache-Control": "no-store" } });
}
