import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

function digitsOnly(s: string) {
  return s.replace(/\D/g, "");
}

function detectBrand(num: string): string {
  if (num.startsWith("4")) return "Visa";
  if (num.startsWith("5") || num.startsWith("6")) return "Mastercard";
  if (num.startsWith("2")) return "Мир";
  if (num.startsWith("3")) return "Карта";
  return "Карта";
}

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const card = await prisma.mockCard.findUnique({ where: { userId: user.id } });
  if (!card) return NextResponse.json(null);
  return NextResponse.json({
    brand: card.brand,
    last4: card.last4,
    holder: card.holder,
    createdAt: card.createdAt.toISOString(),
  });
}

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const num = digitsOnly(String(body.cardNumber ?? ""));
  const cvc = digitsOnly(String(body.cvc ?? ""));
  let expiry = String(body.expiry ?? "").trim().replace(/\s/g, "");
  if (/^\d{4}$/.test(expiry)) {
    expiry = `${expiry.slice(0, 2)}/${expiry.slice(2)}`;
  }
  const holderRaw = typeof body.holder === "string" ? body.holder.trim() : "";
  const holder = holderRaw ? holderRaw.slice(0, 80) : null;

  if (num.length < 13 || num.length > 19) {
    return NextResponse.json({ error: "Некорректный номер карты" }, { status: 400 });
  }
  if (!/^\d{2}\/\d{2}$/.test(expiry)) {
    return NextResponse.json({ error: "Срок действия: ММ/ГГ" }, { status: 400 });
  }
  if (cvc.length < 3 || cvc.length > 4) {
    return NextResponse.json({ error: "Некорректный CVC/CVV" }, { status: 400 });
  }

  const last4 = num.slice(-4);
  const brand = detectBrand(num);

  try {
    await prisma.mockCard.upsert({
      where: { userId: user.id },
      create: { userId: user.id, brand, last4, holder },
      update: { brand, last4, holder },
    });
  } catch (e) {
    console.error("mockCard upsert:", e);
    return NextResponse.json({ error: "Не удалось сохранить карту. Проверьте базу и Prisma." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, brand, masked: `•••• ${last4}` });
}

export async function DELETE() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await prisma.mockCard.deleteMany({ where: { userId: user.id } });
  return NextResponse.json({ ok: true });
}
