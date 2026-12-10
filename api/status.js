globalThis.__carAlerts = globalThis.__carAlerts || new Map();

export default function handler(req, res) {
  const id = typeof req.query?.id === "string" ? req.query.id : "";
  const entry = globalThis.__carAlerts.get(id);

  if (!entry) {
    return res.status(404).json({ status: "unknown" });
  }

  return res.status(200).json({
    status: entry.status,
    replyText: entry.replyText,
  });
}