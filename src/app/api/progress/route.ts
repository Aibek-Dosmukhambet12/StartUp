import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { canUseStudentLessonFeatures } from "@/lib/student-access";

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
  if (!canUseStudentLessonFeatures(user)) {
    return NextResponse.json(
      { error: "Требуется подтверждение демо-оплаты", code: "PAYMENT_REQUIRED" },
      { status: 403 }
    );
  }
  const { lessonId } = await req.json();
  if (!lessonId) return NextResponse.json({ error: "lessonId required" }, { status: 400 });

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { course: true },
  });
  if (!lesson) return NextResponse.json({ error: "Lesson not found" }, { status: 404 });

  const [progress, updated, isNewCompletion] = await prisma.$transaction(async (tx) => {
    const existing = await tx.lessonProgress.findUnique({
      where: { userId_lessonId: { userId: user.id, lessonId } },
    });
    const alreadyCompleted = existing?.completed ?? false;

    const prog = await tx.lessonProgress.upsert({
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
    });

    if (!alreadyCompleted) {
      await tx.user.update({
        where: { id: user.id },
        data: { xp: { increment: lesson.xpReward } },
      });
    }
    const u = await tx.user.findUnique({
      where: { id: user.id },
      select: { xp: true },
    });
    if (!u) return [prog, { xp: 0, level: 1 }, !alreadyCompleted];
    const newLevel = Math.min(99, Math.floor((u.xp ?? 0) / 100) + 1);
    if (!alreadyCompleted) {
      await tx.user.update({
        where: { id: user.id },
        data: { level: newLevel },
      });
    }
    const badgesToGrant = await tx.badge.findMany({
      where: { xpRequired: { lte: u.xp } },
      select: { id: true },
    });
    const existingBadges = await tx.userBadge.findMany({
      where: { userId: user.id },
      select: { badgeId: true },
    });
    const existingIds = new Set(existingBadges.map((e) => e.badgeId));
    for (const badge of badgesToGrant) {
      if (!existingIds.has(badge.id)) {
        await tx.userBadge.create({
          data: { userId: user.id, badgeId: badge.id },
        });
        existingIds.add(badge.id);
      }
    }
    return [prog, { ...u, level: newLevel }, !alreadyCompleted];
  });

  return NextResponse.json({
    progress,
    xp: updated.xp,
    level: updated.level,
    xpGained: isNewCompletion ? lesson.xpReward : 0,
  });
}
