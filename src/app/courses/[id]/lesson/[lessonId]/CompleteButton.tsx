"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CompleteButton({
  lessonId,
  access,
  returnPath,
}: {
  lessonId: string;
  access: "guest" | "need_payment" | "ok";
  returnPath: string;
}) {
  const router = useRouter();
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [xpGained, setXpGained] = useState<number | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [err, setErr] = useState("");

  const complete = async () => {
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403 && data.code === "PAYMENT_REQUIRED") {
        setErr("Сначала подтвердите демо-оплату в разделе «Оплата».");
        return;
      }
      if (res.ok) {
        setDone(true);
        setXpGained(data.xpGained ?? data.xp);
        setShowToast(true);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("user-updated"));
        }
        router.refresh();
        setTimeout(() => setShowToast(false), 3000);
      }
    } finally {
      setLoading(false);
    }
  };

  const nextEnc = encodeURIComponent(returnPath);

  if (access === "guest") {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm text-amber-900">
        <p className="font-medium">Войдите, чтобы отмечать уроки и копить XP.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Link href={`/login?next=${nextEnc}`} className="btn-primary text-sm py-1.5">
            Войти
          </Link>
          <Link
            href={`/register?next=${nextEnc}`}
            className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm font-semibold"
          >
            Регистрация
          </Link>
        </div>
      </div>
    );
  }

  if (access === "need_payment") {
    return (
      <div className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-left text-sm text-violet-900">
        <p className="font-medium">Подтвердите демо-оплату, чтобы отмечать урок пройденным.</p>
        <Link
          href={`/payment?next=${encodeURIComponent(returnPath)}`}
          className="btn-primary mt-2 inline-block text-sm py-1.5"
        >
          Перейти к оплате (демо)
        </Link>
      </div>
    );
  }

  return (
    <>
      {showToast && xpGained != null && (
        <div
          className="fixed left-1/2 top-20 z-50 -translate-x-1/2 animate-fade-in rounded-xl border-2 border-violet-400 bg-white px-6 py-3 shadow-lg"
          role="alert"
        >
          <span className="text-lg font-bold text-violet-700">+{xpGained} XP</span>
          <span className="ml-2 text-[var(--text-muted)]">баллы добавлены на счёт</span>
        </div>
      )}

      {err && (
        <p className="mb-2 text-sm text-red-600">{err}</p>
      )}

      {done ? (
        <div className="flex items-center gap-3 rounded-xl bg-green-100 px-4 py-3 text-green-800">
          <span className="text-xl">✓</span>
          <div>
            <p className="font-semibold">Урок пройден</p>
            {xpGained != null && (
              <p className="text-sm font-bold text-[var(--xp-gold)]">+{xpGained} XP зачислено на ваш счёт</p>
            )}
          </div>
        </div>
      ) : (
        <button
          onClick={complete}
          disabled={loading}
          className="btn-primary disabled:opacity-50"
        >
          {loading ? "Сохранение..." : "Отметить пройденным"}
        </button>
      )}
    </>
  );
}
