globalThis.__carAlerts = globalThis.__carAlerts || new Map();

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).json({ ok: true });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = String(process.env.TELEGRAM_CHAT_ID || "");
  const callback = req.body?.callback_query;

  if (!callback?.data) {
    return res.status(200).json({ ok: true });
  }

  // Only accept taps from your own Telegram chat ID
  if (String(callback.message?.chat?.id) !== chatId) {
    return res.status(200).json({ ok: true });
  }

  const [action, alertId, ...rest] = String(callback.data).split(":");
  const replyText = rest.join(":");

  if (action === "ack" && alertId && globalThis.__carAlerts.has(alertId)) {
    globalThis.__carAlerts.set(alertId, {
      status: "replied",
      replyText,
      updatedAt: Date.now(),
    });
  }

  // Acknowledge the button press so Telegram stops the loading spinner
  if (botToken) {
    await fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        callback_query_id: callback.id,
        text: "Response shown on web page!",
      }),
    }).catch(() => {});
  }

  return res.status(200).json({ ok: true });
}