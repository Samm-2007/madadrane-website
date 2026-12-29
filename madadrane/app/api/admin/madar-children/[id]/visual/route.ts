import { NextRequest, NextResponse } from "next/server";
import { hasAdminSessionInRequest } from "@/lib/admin-auth";
import { updateMadarChildVisualContent } from "@/lib/madar-children-store";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type UpdateVisualBody = {
  mainImage?: string;
  galleryImages?: string[];
  videoUrl?: string | null;
  name?: string;
  title?: string;
  description?: string;
  fullDescription?: string;
};

export async function PUT(request: NextRequest, context: RouteContext) {
  if (!hasAdminSessionInRequest(request)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as UpdateVisualBody;
  const { id } = await context.params;

  const updated = await updateMadarChildVisualContent(id, {
    name: body.name,
    title: body.title,
    mainImage: body.mainImage,
    galleryImages: body.galleryImages,
    description: body.description,
    fullDescription: body.fullDescription,
    videoUrl: body.videoUrl,
  });

  if (!updated) {
    return NextResponse.json({ message: "موردی یافت نشد." }, { status: 404 });
  }

  return NextResponse.json({ success: true, child: updated });
}
