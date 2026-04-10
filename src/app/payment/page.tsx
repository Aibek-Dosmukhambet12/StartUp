import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import PaymentClient from "./PaymentClient";

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const user = await getSession();
  if (!user) redirect("/login?next=/payment");
  const p = await searchParams;
  const next = typeof p.next === "string" ? p.next : undefined;
  return <PaymentClient returnAfterPay={next} />;
}
