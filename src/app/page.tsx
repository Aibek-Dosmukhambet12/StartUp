import Link from "next/link";
import { getSession } from "@/lib/auth";

export default async function Home() {
  const user = await getSession();

  return (
    <div className="pb-16">
      <section className="relative overflow-hidden rounded-3xl border border-violet-200/60 bg-gradient-to-br from-violet-50 via-white to-amber-50/80 px-6 py-14 text-center sm:px-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-amber-200/30 blur-3xl" />
        <p className="relative mb-4 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-1.5 text-sm font-medium text-violet-800 shadow-sm">
          <span aria-hidden>📚</span> Study Task — онлайн-школа с геймификацией
        </p>
        <h1 className="relative mx-auto mb-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl">
          <span className="gradient-text">Учись по школьным предметам</span>
          <br />
          <span className="text-[var(--text)]">с уроками, видео и тестами</span>
        </h1>
        <p className="relative mx-auto mb-10 max-w-2xl text-lg text-[var(--text-muted)]">
          Здесь собраны курсы по математике, языкам, физике и другим дисциплинам. За каждый урок и тест вы
          получаете <strong className="text-[var(--text)]">опыт (XP)</strong>, повышаете{" "}
          <strong className="text-[var(--text)]">уровень</strong>, открываете{" "}
          <strong className="text-[var(--text)]">достижения</strong> и соревнуетесь в{" "}
          <strong className="text-[var(--text)]">лидерборде по предметам</strong> — всё в одном месте.
        </p>
        <div className="relative flex flex-wrap items-center justify-center gap-3">
          <Link href="/courses" className="btn-primary px-8 py-3 text-base">
            Смотреть курсы
          </Link>
          {user ? (
            <Link
              href="/payment"
              className="rounded-xl border border-[var(--border)] bg-white px-6 py-3 font-semibold text-[var(--text)] shadow-sm transition hover:border-violet-300"
            >
              Демо-оплата и карта
            </Link>
          ) : (
            <>
              <Link href="/register" className="btn-primary px-8 py-3 text-base">
                Создать аккаунт
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-[var(--border)] bg-white/90 px-6 py-3 font-semibold text-[var(--text)] transition hover:border-violet-400"
              >
                Уже есть вход
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="mb-3 text-center text-2xl font-bold md:text-3xl">Что есть на платформе</h2>
        <p className="mx-auto mb-10 max-w-2xl text-center text-[var(--text-muted)]">
          Откройте каталог, выберите класс и предмет — внутри курса уроки с текстом, при необходимости видео и
          <strong className="text-[var(--text)]"> тест по уроку</strong> (доступен после входа в аккаунт).
        </p>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 card-hover">
            <div className="mb-3 text-3xl">📖</div>
            <h3 className="mb-2 text-lg font-bold">Курсы по предметам</h3>
            <p className="text-sm text-[var(--text-muted)]">
              Фильтр по классу и предмету: математика, русский, физика, информатика и другие школьные дисциплины.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 card-hover">
            <div className="mb-3 text-3xl">🎬</div>
            <h3 className="mb-2 text-lg font-bold">Уроки и видео</h3>
            <p className="text-sm text-[var(--text-muted)]">
              Материал урока, встроенное видео (например, с YouTube), навигация между уроками курса.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 card-hover">
            <div className="mb-3 text-3xl">✅</div>
            <h3 className="mb-2 text-lg font-bold">Тесты после урока</h3>
            <p className="text-sm text-[var(--text-muted)]">
              Вопросы с вариантами ответов: прогресс и XP сохраняются для зарегистрированных пользователей.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 card-hover">
            <div className="mb-3 text-3xl">⭐</div>
            <h3 className="mb-2 text-lg font-bold">XP и уровни</h3>
            <p className="text-sm text-[var(--text-muted)]">
              За уроки начисляется опыт; каждые 100 XP — новый уровень. В профиле виден прогресс.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 card-hover">
            <div className="mb-3 text-3xl">🏅</div>
            <h3 className="mb-2 text-lg font-bold">Достижения и лидерборд</h3>
            <p className="text-sm text-[var(--text-muted)]">
              Значки за рубежи по XP; рейтинг по предметам — для вошедших пользователей.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 card-hover">
            <div className="mb-3 text-3xl">💳</div>
            <h3 className="mb-2 text-lg font-bold">Демо-оплата</h3>
            <p className="text-sm text-[var(--text-muted)]">
              Раздел с тестовой привязкой карты и имитацией оплаты — без реальных списаний, для демонстрации
              интерфейса.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16 rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] px-6 py-12 text-center sm:px-10">
        <h2 className="mb-3 text-2xl font-bold">Как начать</h2>
        <ol className="mx-auto max-w-xl list-decimal space-y-3 pl-5 text-left text-[var(--text-muted)]">
          <li>
            <strong className="text-[var(--text)]">Зарегистрируйтесь</strong> или войдите — чтобы проходить тесты,
            сохранять XP и участвовать в рейтинге.
          </li>
          <li>
            <strong className="text-[var(--text)]">Выберите курс</strong> в каталоге по классу и предмету.
          </li>
          <li>
            <strong className="text-[var(--text)]">Проходите уроки</strong>, отвечайте в тесте и отмечайте урок
            выполненным.
          </li>
        </ol>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/courses" className="btn-primary px-6 py-2">
            Перейти к курсам
          </Link>
          {!user && (
            <Link href="/register" className="btn-ghost px-6 py-2">
              Регистрация
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
