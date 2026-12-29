import { NextResponse } from "next/server";
import { getAllMadarChildrenFromStore } from "@/lib/madar-children-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const children = await getAllMadarChildrenFromStore();
  return NextResponse.json({ children });
}
