import { NextResponse } from "next/server";
import { getAllHeroSlidesFromStore } from "@/lib/hero-slides-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const slides = await getAllHeroSlidesFromStore();
  return NextResponse.json({ slides });
}
