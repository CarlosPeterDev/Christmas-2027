// Anonymous visit counter: tells the owner's Telegram bot "visitor #N". No IP, device or location is read or sent.
// The bot token lives in the TELEGRAM_BOT_TOKEN environment variable on Vercel (never in the browser).
// The owner's chat is discovered from the first message sent to the bot; the running number is kept in the
// bot's pinned message, so no database is needed.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return res.status(200).json({ tokenSet: false, ok: false, reason: 'TELEGRAM_BOT_TOKEN-missing-redeploy-after-adding' });
  const api = (m, body) => fetch(`https://api.telegram.org/bot${token}/${m}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) }).then((r) => r.json());
  if (req.method !== 'POST') {
    // Owner diagnostics (open /api/visit in a browser): says what is missing, reveals no secrets.
    try {
      const me = await api('getMe'); const wh = await api('getWebhookInfo'); const up = await api('getUpdates', { limit: 100 });
      const chat = (up.result || []).some((u) => u.message && u.message.chat && u.message.chat.type === 'private');
      return res.status(200).json({ tokenSet: true, tokenValid: !!me.ok, webhookSet: !!(wh.result && wh.result.url), updatesError: up.ok ? null : up.description, chatFound: chat });
    } catch (e) { return res.status(200).json({ tokenSet: true, error: 'telegram-unreachable' }); }
  }
  try {
    const up = await api('getUpdates', { limit: 100, allowed_updates: ['message'] });
    const msg = (up.result || []).map((u) => u.message).filter((m) => m && m.chat && m.chat.type === 'private').pop();
    if (!msg) return res.status(200).json({ ok: false, reason: 'send-the-bot-a-message-first' });
    const chat = msg.chat.id;
    const info = await api('getChat', { chat_id: chat });
    const m = /#(\d+)/.exec((info.result && info.result.pinned_message && info.result.pinned_message.text) || '');
    const n = (m ? parseInt(m[1], 10) : 0) + 1;
    const sent = await api('sendMessage', { chat_id: chat, text: `👀 Visitor #${n}` });
    if (sent.ok) await api('pinChatMessage', { chat_id: chat, message_id: sent.result.message_id, disable_notification: true });
    return res.status(200).json({ ok: !!sent.ok });
  } catch {
    return res.status(200).json({ ok: false });
  }
}
