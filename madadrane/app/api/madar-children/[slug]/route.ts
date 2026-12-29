import { NextResponse } from "next/server";
import { getMadarChildBySlugFromStore } from "@/lib/madar-children-store";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_: Request, context: RouteContext) {
  const { slug } = await context.params;
  const child = await getMadarChildBySlugFromStore(slug);

  if (!child) {
    return NextResponse.json(
      { message: "محتوا پیدا نشد." },
      { status: 404 }
    );
  }

  return NextResponse.json({ child });
}
