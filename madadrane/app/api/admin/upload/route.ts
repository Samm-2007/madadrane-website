import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { hasAdminSessionInRequest } from "@/lib/admin-auth";
import { uploadMediaToObjectStorage } from "@/lib/object-storage";

const MAX_UPLOAD_SIZE_BYTES = 80 * 1024 * 1024;
export const runtime = "nodejs";

function getFileExtension(file: File): string {
  const fromName = path.extname(file.name || "").toLowerCase();
  if (fromName) {
    return fromName;
  }

  const mime = file.type.toLowerCase();
  if (mime.startsWith("image/")) {
    return ".jpg";
  }
  if (mime.startsWith("video/")) {
    return ".mp4";
  }
  return "";
}

export async function POST(request: NextRequest) {
  if (!hasAdminSessionInRequest(request)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ message: "فایل ارسال نشده است." }, { status: 400 });
  }

  if (file.size === 0) {
    return NextResponse.json({ message: "فایل خالی است." }, { status: 400 });
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return NextResponse.json(
      { message: "حجم فایل بیش از حد مجاز است." },
      { status: 413 }
    );
  }

  const fileType = file.type.toLowerCase();
  const isImage = fileType.startsWith("image/");
  const isVideo = fileType.startsWith("video/");

  if (!isImage && !isVideo) {
    return NextResponse.json(
      { message: "فقط تصویر یا ویدیو قابل آپلود است." },
      { status: 400 }
    );
  }

  const extension = getFileExtension(file);
  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const uploaded = await uploadMediaToObjectStorage({
      body: buffer,
      extension,
      contentType: file.type || (isVideo ? "video/mp4" : "image/jpeg"),
    });

    return NextResponse.json({
      success: true,
      url: uploaded.url,
      key: uploaded.key,
      mediaType: isVideo ? "video" : "image",
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "آپلود در Object Storage با خطا مواجه شد.",
      },
      { status: 500 }
    );
  }
}
