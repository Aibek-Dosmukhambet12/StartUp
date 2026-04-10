"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const DEMO_TEMPLATE = {
  holder: "IVAN IVANOV",
  cardDigits: "4242424242424242",
  expiry: "12/30",
  cvc: "123",
};

function formatCardGroups(digits: string): string {
  const d = digits.replace(/\D/g, "").slice(0, 19);
  const parts = d.match(/.{1,4}/g);
  return parts ? parts.join(" ") : "";
}

function formatExpiryDigits(raw: string): string {
  const d = raw.replace(/\D/g, "").slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}/${d.slice(2)}`;
}

function formatCvc(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 4);
}

type SavedCard = {
  brand: string;
  last4: string;
  holder: string | null;
  createdAt: string;
};

export default function PaymentClient({ returnAfterPay }: { returnAfterPay?: string }) {
  const router = useRouter();
  const [card, setCard] = useState<SavedCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [holder, setHolder] = useState(DEMO_TEMPLATE.holder);
  const [cardNumber, setCardNumber] = useState(() => formatCardGroups(DEMO_TEMPLATE.cardDigits));
  const [expiry, setExpiry] = useState(DEMO_TEMPLATE.expiry);
  const [cvc, setCvc] = useState(DEMO_TEMPLATE.cvc);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [payAmount, setPayAmount] = useState("99");
  const [payResult, setPayResult] = useState<string | null>(null);
  const [payLoading, setPayLoading] = useState(false);

  const load = (initial = false) => {
    fetch("/api/payment/card", { credentials: "include", cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) return null;
        if (!r.ok) return null;
        return r.json();
      })
      .then((data: SavedCard | null) => setCard(data))
      .finally(() => {
        if (initial) setLoading(false);
      });
  };

  useEffect(() => {
    load(true);
  }, []);

  const attachCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/payment/card", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          holder,
          cardNumber,
          expiry,
          cvc,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || `Ошибка ${res.status}`);
        return;
      }
      router.refresh();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("user-updated"));
      }
      load(false);
    } finally {
      setSaving(false);
    }
  };

  const detach = async () => {
    await fetch("/api/payment/card", { method: "DELETE", credentials: "include" });
    setCard(null);
    setPayResult(null);
    router.refresh();
    window.dispatchEvent(new CustomEvent("user-updated"));
  };

  const mockPay = async () => {
    setPayLoading(true);
    setPayResult(null);
    try {
      const res = await fetch("/api/payment/mock-pay", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountRub: Number(payAmount.replace(",", ".")) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPayResult(data.error || "Ошибка");
        return;
      }
      setPayResult(
        `Тестовая оплата прошла: ${data.amountRub} ₽. Чек ${data.receiptId}. Карта: ${data.cardLabel}. Доступ к тестам открыт.`
      );
      router.refresh();
      window.dispatchEvent(new CustomEvent("user-updated"));
      if (returnAfterPay && returnAfterPay.startsWith("/") && !returnAfterPay.startsWith("//")) {
        setTimeout(() => {
          window.location.assign(returnAfterPay);
        }, 600);
      }
    } finally {
      setPayLoading(false);
    }
  };

  if (loading) {
    return <p className="text-[var(--text-muted)]">Загрузка…</p>;
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-2 text-3xl font-bold">Оплата (демо)</h1>
      <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        Это <strong>учебный режим</strong>: реальных списаний нет. Номер форматируется автоматически; сохраняются только
        последние 4 цифры и тип карты. После кнопки «Оплатить (демо)» открываются тесты и отметка уроков.
      </p>

      {card ? (
        <div className="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
          <h2 className="mb-2 text-lg font-bold">Привязанная карта</h2>
          <p className="text-[var(--text)]">
            {card.brand} <span className="font-mono text-lg">•••• {card.last4}</span>
          </p>
          {card.holder && <p className="mt-1 text-sm text-[var(--text-muted)]">{card.holder}</p>}
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Добавлена {new Date(card.createdAt).toLocaleString("ru-RU")}
          </p>
          <button type="button" onClick={detach} className="btn-ghost mt-4 text-sm text-red-600">
            Отвязать карту
          </button>
        </div>
      ) : (
        <form onSubmit={attachCard} className="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
          <h2 className="mb-4 text-lg font-bold">Прикрепить карту</h2>
          <p className="mb-4 text-xs text-[var(--text-muted)]">
            Поля уже заполнены тестовыми данными — можно сразу нажать «Сохранить».
          </p>
          {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
          <label className="mb-3 block">
            <span className="text-sm text-[var(--text-muted)]">Имя на карте</span>
            <input
              value={holder}
              onChange={(e) => setHolder(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2"
              placeholder="IVAN IVANOV"
              autoComplete="cc-name"
            />
          </label>
          <label className="mb-3 block">
            <span className="text-sm text-[var(--text-muted)]">Номер карты</span>
            <input
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCardGroups(e.target.value))}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2 font-mono"
              placeholder="4242 4242 4242 4242"
              inputMode="numeric"
              autoComplete="cc-number"
            />
          </label>
          <div className="mb-4 flex gap-3">
            <label className="flex-1">
              <span className="text-sm text-[var(--text-muted)]">Срок (только цифры)</span>
              <input
                value={expiry}
                onChange={(e) => setExpiry(formatExpiryDigits(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2 font-mono"
                placeholder="12/30"
                inputMode="numeric"
                autoComplete="cc-exp"
              />
            </label>
            <label className="w-28">
              <span className="text-sm text-[var(--text-muted)]">CVC</span>
              <input
                value={cvc}
                onChange={(e) => setCvc(formatCvc(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2 font-mono"
                placeholder="123"
                inputMode="numeric"
                autoComplete="cc-csc"
              />
            </label>
          </div>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? "Сохранение…" : "Сохранить карту (демо)"}
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
        <h2 className="mb-2 text-lg font-bold">Подтверждение оплаты (демо)</h2>
        <p className="mb-4 text-sm text-[var(--text-muted)]">
          Нажмите «Оплатить», чтобы симулировать успешную оплату и открыть тесты.
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <label>
            <span className="text-sm text-[var(--text-muted)]">Сумма, ₽</span>
            <input
              type="text"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="mt-1 w-32 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-4 py-2"
            />
          </label>
          <button
            type="button"
            onClick={mockPay}
            disabled={payLoading || !card}
            className="btn-primary disabled:opacity-50"
          >
            {payLoading ? "…" : "Оплатить (демо)"}
          </button>
        </div>
        {!card && (
          <p className="mt-3 text-sm text-[var(--text-muted)]">Сначала привяжите карту выше.</p>
        )}
        {payResult && (
          <p className="mt-4 rounded-lg bg-green-100 px-3 py-2 text-sm text-green-900">{payResult}</p>
        )}
      </div>
    </div>
  );
}
