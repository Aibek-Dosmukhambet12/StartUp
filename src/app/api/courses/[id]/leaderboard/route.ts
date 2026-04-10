import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

/** Лидерборд внутри курса: кто сколько уроков прошёл в этом курсе */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const sessionUser = await getSession();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: courseId } = await params;
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, lessons: { select: { id: true } } },
  });
  if (!course) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const lessonIds = course.lessons.map((l) => l.id);
  const totalLessons = lessonIds.length;

  const progress = await prisma.lessonProgress.findMany({
    where: { lessonId: { in: lessonIds }, completed: true },
    include: { user: { select: { id: true, name: true } } },
  });

  const byUser = new Map<string, { name: string; completed: number }>();
  for (const p of progress) {
    const cur = byUser.get(p.userId) ?? { name: p.user.name, completed: 0 };
    cur.completed += 1;
    byUser.set(p.userId, cur);
  }

  const list = Array.from(byUser.entries())
    .map(([userId, data]) => ({
      userId,
      name: data.name,
      completed: data.completed,
      totalLessons,
    }))
    .sort((a, b) => b.completed - a.completed)
    .slice(0, 20);

  return NextResponse.json(list);
}
