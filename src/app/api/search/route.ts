import { NextResponse } from "next/server";
import { buildSearchIndex } from "@/lib/data/search";

export async function GET() {
  try {
    const items = await buildSearchIndex();
    return NextResponse.json(
      { items },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } },
    );
  } catch (err) {
    console.error("[search] index failed:", (err as Error).message);
    return NextResponse.json({ items: [], error: "Index tidak tersedia" }, { status: 503 });
  }
}
