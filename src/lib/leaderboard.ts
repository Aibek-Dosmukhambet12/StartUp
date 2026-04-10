import { prisma } from "./db";

export type SubjectLeaderboardEntry = {
  userId: string;
  name: string;
  level: number;
  subjectXp: number;
};

/** Топ учеников по сумме XP за пройденные уроки в курсах данного предмета (category) */
export async function getLeaderboardBySubject(
  category: string,
  take = 50
): Promise<SubjectLeaderboardEntry[]> {
  const progress = await prisma.lessonProgress.findMany({
    where: {
      completed: true,
      lesson: { course: { category } },
    },
    select: {
      userId: true,
      user: { select: { name: true, level: true } },
      lesson: { select: { xpReward: true } },
    },
  });

  const byUser = new Map<string, { name: string; level: number; xp: number }>();
  for (const p of progress) {
    const cur = byUser.get(p.userId) ?? {
      name: p.user.name,
      level: p.user.level,
      xp: 0,
    };
    cur.xp += p.lesson.xpReward;
    byUser.set(p.userId, cur);
  }

  return Array.from(byUser.entries())
    .map(([userId, data]) => ({
      userId,
      name: data.name,
      level: data.level,
      subjectXp: data.xp,
    }))
    .sort((a, b) => b.subjectXp - a.subjectXp)
    .slice(0, take);
}
