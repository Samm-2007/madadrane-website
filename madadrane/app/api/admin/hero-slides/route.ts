import { NextRequest, NextResponse } from "next/server";
import { hasAdminSessionInRequest } from "@/lib/admin-auth";
import { saveAllHeroSlidesToStore } from "@/lib/hero-slides-store";
import type { HeroSlide } from "@/data/heroSlides";

type UpdateSlidesBody = {
  slides?: HeroSlide[];
};

export async function PUT(request: NextRequest) {
  if (!hasAdminSessionInRequest(request)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as UpdateSlidesBody;
  const slides = body.slides ?? [];

  if (!Array.isArray(slides)) {
    return NextResponse.json({ message: "فرمت داده نامعتبر است." }, { status: 400 });
  }

  const hasInvalidSlide = slides.some(
    (slide) =>
      !slide ||
      typeof slide.id !== "string" ||
      typeof slide.image !== "string" ||
      typeof slide.title !== "string"
  );

  if (hasInvalidSlide) {
    return NextResponse.json(
      { message: "هر اسلاید باید شامل id، image و title باشد." },
      { status: 400 }
    );
  }

  await saveAllHeroSlidesToStore(slides);
  return NextResponse.json({ success: true });
}
