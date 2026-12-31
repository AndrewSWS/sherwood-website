// Emails sales@ when a quote request is added.
// Called by a Supabase database webhook on INSERT into public.quote_requests.
// Secrets to set on the project (never in this file):
//   RESEND_API_KEY   key from the email service
//   WEBHOOK_SECRET   long random text, also sent by the webhook as the x-webhook-secret header
//   MAIL_FROM        optional sender, once the domain is verified with the email service
const TO = "sales@sherwoodsteelinc.com";

type Item = { material?: string; gauge?: string; width_in?: string; length_in?: string; quantity?: string };

const oneLine = (v: unknown) => String(v ?? "").replace(/\s+/g, " ").trim();

function size(i: Item) {
  const w = oneLine(i.width_in), l = oneLine(i.length_in);
  return w && l ? `${w} x ${l} in` : w ? `${w} in wide` : l ? `${l} in long` : "";
}

Deno.serve(async (req: Request) => {
  const secret = Deno.env.get("WEBHOOK_SECRET");
  if (!secret || req.headers.get("x-webhook-secret") !== secret) return new Response("Not allowed", { status: 401 });

  const { type, table, record: r } = await req.json();
  if (type !== "INSERT" || table !== "quote_requests" || !r) return new Response("Ignored");

  const items = (Array.isArray(r.items) ? r.items : []).map((i: Item) =>
    `- ${oneLine(i.quantity)} x ${[oneLine(i.material), oneLine(i.gauge), size(i)].filter(Boolean).join(", ")}`);
  const text = [
    `${oneLine(r.name)}${r.company ? `, ${oneLine(r.company)}` : ""}`,
    `Phone: ${oneLine(r.phone)}`,
    `Email: ${oneLine(r.email)}`,
    `${oneLine(r.method)}${r.zip ? `, ZIP ${oneLine(r.zip)}` : ""}`,
    "", "Items:", ...items,
    ...(r.notes ? ["", "Notes:", String(r.notes)] : []),
    "", "Reply to this email to answer the customer.",
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `quote-${r.id}`,
    },
    body: JSON.stringify({
      from: Deno.env.get("MAIL_FROM") ?? "Sherwood Steel website <onboarding@resend.dev>",
      to: [TO],
      reply_to: oneLine(r.email),
      subject: `Quote request #${r.id} from ${oneLine(r.company || r.name)}`,
      text,
    }),
  });
  if (!res.ok) {
    console.error("Email failed", res.status, await res.text());
    return new Response("Email failed", { status: 502 });
  }
  return new Response("Sent");
});
