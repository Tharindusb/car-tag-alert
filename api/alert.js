const ALLOWED_REASONS = new Set([
  "🚗 Blocking Driveway",
  "🚨 Emergency",
  "💡 Lights Left On",
]);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return res.status(500).json({ error: "Server notification config missing" });
  }

  const { reason, note } = req.body || {};
  if (!ALLOWED_REASONS.has(reason)) {
    return res.status(400).json({ error: "Invalid alert reason" });
  }

  const cleanNote = typeof note === "string" ? note.trim().slice(0, 400) : "";
  const timestamp = new Date().toISOString();

  const lines = [
    "🚨 *CAR TAG ALERT*",
    `*Reason:* ${reason}`,
  ];
  if (cleanNote) {
    lines.push(`*Note:* ${cleanNote}`);
  }
  lines.push(`*Time (UTC):* ${timestamp}`);

  const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;

  try {
    const tgRes = await fetch(telegramUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join("\n"),
        parse_mode: "Markdown",
      }),
    });

    if (!tgRes.ok) {
      return res.status(502).json({ error: "Telegram API rejected message" });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: "Network error contacting Telegram" });
  }
}