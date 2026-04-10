import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

/** Имитация списания: только для демо, деньги не переводятся */
export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const card = await prisma.mockCard.findUnique({ where: { userId: user.id } });
  if (!card) {
    return NextResponse.json({ error: "Сначала привяжите карту на этой странице" }, { status: 400 });
  }

  let amountRub = Number((await req.json()).amountRub);
  if (!Number.isFinite(amountRub)) amountRub = 99;
  amountRub = Math.round(Math.max(1, Math.min(999_999, amountRub)));

  await prisma.user.update({
    where: { id: user.id },
    data: { demoPaymentConfirmed: true },
  });

  const receiptId = `DEMO-${Date.now()}`;

  return NextResponse.json({
    ok: true,
    demo: true,
    amountRub,
    currency: "RUB",
    receiptId,
    paidAt: new Date().toISOString(),
    cardLabel: `${card.brand} •••• ${card.last4}`,
  });
}
