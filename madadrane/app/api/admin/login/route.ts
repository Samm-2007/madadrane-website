import { NextResponse } from "next/server";
import {
  ADMIN_PANEL_PATH,
  ADMIN_SESSION_COOKIE,
  adminSessionOptions,
  createAdminSessionValue,
  isValidAdminPassword,
} from "@/lib/admin-auth";

type LoginBody = {
  password?: string;
};

export async function POST(request: Request) {
  let password = "";
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const body = (await request.json()) as LoginBody;
    password = body.password ?? "";
  } else {
    const formData = await request.formData();
    password = String(formData.get("password") ?? "");
  }

  if (!isValidAdminPassword(password)) {
    return NextResponse.json(
      { success: false, message: "رمز عبور اشتباه است." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({
    success: true,
    redirectTo: ADMIN_PANEL_PATH,
  });

  response.cookies.set(
    ADMIN_SESSION_COOKIE,
    createAdminSessionValue(),
    adminSessionOptions
  );

  return response;
}
