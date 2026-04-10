import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getLeaderboardBySubject } from "@/lib/leaderboard";
import { SCHOOL_SUBJECTS } from "@/lib/subjects";

export async function GET(req: Request) {
  const sessionUser = await getSession();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const raw = searchParams.get("subject");
  const subject =
    raw && SCHOOL_SUBJECTS.includes(raw) ? raw : SCHOOL_SUBJECTS[0] ?? "Математика";

  const users = await getLeaderboardBySubject(subject, 50);
  return NextResponse.json(users);
}
