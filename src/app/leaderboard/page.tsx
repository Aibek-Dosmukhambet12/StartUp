import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getLeaderboardBySubject } from "@/lib/leaderboard";
import { SCHOOL_SUBJECTS } from "@/lib/subjects";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string | string[] }>;
}) {
  const user = await getSession();
  if (!user) {
    redirect("/login?next=/leaderboard");
  }

  const p = await searchParams;
  const raw =
    typeof p.subject === "string" ? p.subject : Array.isArray(p.subject) ? p.subject[0] : undefined;
  const subject =
    raw && SCHOOL_SUBJECTS.includes(raw) ? raw : SCHOOL_SUBJECTS[0] ?? "Математика";

  const rows = await getLeaderboardBySubject(subject, 50);

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">Лидерборд</h1>
      <p className="mb-6 text-[var(--text-muted)]">
        Рейтинг по предмету: XP начисляются за пройденные уроки курсов этой категории. Выберите
        предмет ниже.
      </p>

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-bold">Предмет</h2>
        <div className="flex flex-wrap gap-2">
          {SCHOOL_SUBJECTS.map((subj) => {
            const href =
              subj === subject
                ? "/leaderboard"
                : `/leaderboard?subject=${encodeURIComponent(subj)}`;
            return (
              <Link
                key={subj}
                href={href}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  subject === subj
                    ? "bg-violet-600 text-white"
                    : "bg-[var(--bg-elevated)] text-[var(--text)] hover:bg-violet-100"
                }`}
              >
                {subj}
              </Link>
            );
          })}
        </div>
      </section>

      <p className="mb-4 text-sm font-semibold text-[var(--text)]">
        Сейчас: <span className="text-violet-600">{subject}</span>
      </p>

      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-sm">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--bg-elevated)]">
              <th className="px-4 py-3 text-left text-sm font-semibold text-[var(--text)]">#</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-[var(--text)]">Ученик</th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-[var(--text)]">Уровень</th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-[var(--text)]">
                XP ({subject})
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[var(--text-muted)]">
                  По этому предмету пока нет прогресса. Пройдите уроки в курсах категории «{subject}».
                </td>
              </tr>
            ) : (
              rows.map((u, i) => (
                <tr
                  key={u.userId}
                  className="border-b border-[var(--border)] last:border-0 transition hover:bg-[var(--bg-elevated)]/50"
                >
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                        i === 0
                          ? "bg-amber-100 text-amber-700"
                          : i === 1
                            ? "bg-slate-200 text-slate-600"
                            : i === 2
                              ? "bg-amber-50 text-amber-800"
                              : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                      }`}
                    >
                      {i + 1}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-[var(--text)]">{u.name}</td>
                  <td className="px-4 py-3 text-right">
                    <span className="rounded-full bg-violet-100 px-2 py-0.5 text-sm font-semibold text-violet-700">
                      LVL {u.level}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-[var(--xp-gold)]">
                    ★ {u.subjectXp}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
        <Link href="/profile" className="text-[var(--accent)] hover:underline">
          Мой профиль
        </Link>
        {" · "}
        <Link href="/courses" className="text-[var(--accent)] hover:underline">
          Курсы
        </Link>
      </p>
    </div>
  );
}
