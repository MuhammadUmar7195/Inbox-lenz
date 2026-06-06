import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await auth();
    const { userId } = session;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = await session.getToken({ template: "extension" }); // configure in clerk dashboard

    return NextResponse.json({ token });
  } catch (error) {
    console.error("Error generating extension token:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
