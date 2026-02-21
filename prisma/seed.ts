import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashed = await bcrypt.hash("password123", 10);
  await prisma.user.upsert({
    where: { email: "student@edu.ru" },
    update: {},
    create: {
      email: "student@edu.ru",
      password: hashed,
      name: "Тестовый Студент",
      xp: 0,
      level: 1,
    },
  });

  const badges = await Promise.all([
    prisma.badge.upsert({
      where: { id: "badge-1" },
      update: {},
      create: {
        id: "badge-1",
        name: "Первый шаг",
        description: "Заверши первый урок",
        icon: "🎯",
        xpRequired: 10,
      },
    }),
    prisma.badge.upsert({
      where: { id: "badge-2" },
      update: {},
      create: {
        id: "badge-2",
        name: "Студент",
        description: "Набери 100 XP",
        icon: "📚",
        xpRequired: 100,
      },
    }),
    prisma.badge.upsert({
      where: { id: "badge-3" },
      update: {},
      create: {
        id: "badge-3",
        name: "Знаток",
        description: "Набери 500 XP",
        icon: "⭐",
        xpRequired: 500,
      },
    }),
  ]);

  const course1 = await prisma.course.upsert({
    where: { id: "course-js" },
    update: {},
    create: {
      id: "course-js",
      title: "JavaScript с нуля",
      description: "Основы программирования на JavaScript: переменные, функции, DOM.",
      category: "Программирование",
      difficulty: "beginner",
      xpReward: 150,
      image: "🟨",
      lessons: {
        create: [
          { title: "Введение в JS", content: "Что такое JavaScript и зачем он нужен. Подключение скриптов.", order: 0, xpReward: 15 },
          { title: "Переменные и типы", content: "let, const, типы данных: number, string, boolean.", order: 1, xpReward: 15 },
          { title: "Функции", content: "Объявление функций, стрелочные функции, возврат значений.", order: 2, xpReward: 20 },
          { title: "Массивы и объекты", content: "Работа с массивами и объектами. Методы map, filter, reduce.", order: 3, xpReward: 25 },
          { title: "DOM и события", content: "Выбор элементов, изменение контента, обработчики событий.", order: 4, xpReward: 25 },
        ],
      },
    },
    include: { lessons: true },
  });

  const course2 = await prisma.course.upsert({
    where: { id: "course-react" },
    update: {},
    create: {
      id: "course-react",
      title: "React за неделю",
      description: "Компоненты, хуки, состояние и маршрутизация в React.",
      category: "Frontend",
      difficulty: "intermediate",
      xpReward: 200,
      image: "⚛️",
      lessons: {
        create: [
          { title: "Что такое React", content: "Компонентный подход. JSX и виртуальный DOM.", order: 0, xpReward: 20 },
          { title: "Компоненты", content: "Функциональные компоненты, пропсы, композиция.", order: 1, xpReward: 25 },
          { title: "useState и useEffect", content: "Локальное состояние и побочные эффекты.", order: 2, xpReward: 30 },
          { title: "Роутинг", content: "React Router: страницы и навигация.", order: 3, xpReward: 25 },
        ],
      },
    },
    include: { lessons: true },
  });

  const course3 = await prisma.course.upsert({
    where: { id: "course-english" },
    update: {},
    create: {
      id: "course-english",
      title: "Английский A2",
      description: "Грамматика и лексика уровня A2: настоящее и прошедшее время.",
      category: "Языки",
      difficulty: "beginner",
      xpReward: 120,
      image: "🇬🇧",
      lessons: {
        create: [
          { title: "Present Simple", content: "Утверждения, вопросы, отрицания. Маркеры времени.", order: 0, xpReward: 15 },
          { title: "Past Simple", content: "Правильные и неправильные глаголы. Когда использовать.", order: 1, xpReward: 20 },
          { title: "Словарный запас: работа", content: "Профессии, офис, собеседование.", order: 2, xpReward: 15 },
        ],
      },
    },
    include: { lessons: true },
  });

  console.log("Seed done:", { course1: course1.id, course2: course2.id, course3: course3.id, badges: badges.length });
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
