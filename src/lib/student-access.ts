/** Доступ к тестам и отметке «пройдено» для учеников после демо-оплаты. Учителя — без ограничения. */
export function canUseStudentLessonFeatures(user: {
  role: string;
  demoPaymentConfirmed: boolean;
} | null): boolean {
  if (!user) return false;
  if (user.role === "teacher") return true;
  return user.demoPaymentConfirmed === true;
}
