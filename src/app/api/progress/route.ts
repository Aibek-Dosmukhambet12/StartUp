import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const progress = await prisma.lessonProgress.findMany({
    where: { userId: user.id },
    include: { lesson: true },
  });
  return NextResponse.json(progress);
}

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { lessonId } = await req.json();
  if (!lessonId) return NextResponse.json({ error: "lessonId required" }, { status: 400 });

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { course: true },
  });
  if (!lesson) return NextResponse.json({ error: "Lesson not found" }, { status: 404 });

  const [progress] = await prisma.$transaction([
    prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: { userId: user.id, lessonId },
      },
      create: {
        userId: user.id,
        lessonId,
        completed: true,
        completedAt: new Date(),
      },
      update: {
        completed: true,
        completedAt: new Date(),
      },
    }),
    prisma.user.update({
      where: { id: user.id },
      data: {
        xp: { increment: lesson.xpReward },
      },
    }),
  ]);

  const updated = await prisma.user.findUnique({
    where: { id: user.id },
    select: { xp: true, level: true },
  });

  return NextResponse.json({
    progress,
    xp: updated?.xp ?? 0,
    level: updated?.level ?? 1,
  });
}
