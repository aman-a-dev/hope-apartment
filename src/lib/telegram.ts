import { Bot } from "grammy";

/**
 * Telegram Bot notifications (server-side only).
 *
 * Uses grammy (already in dependencies) with the bot token from
 * TELEGRAM_BOT_TOKEN. A fresh Bot instance per send keeps this safe in
 * serverless/edge-adjacent runtimes — sendMessage is stateless.
 *
 * Chat ids are the user's Telegram numeric id (`User.telegramId`),
 * captured during Telegram OIDC sign-in.
 */

export function isTelegramBotConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

export async function sendTelegramMessage(
  chatId: string,
  htmlText: string,
): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    throw new Error("TELEGRAM_BOT_TOKEN is not configured");
  }
  const bot = new Bot(token);
  await bot.api.sendMessage(chatId, htmlText, {
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
  });
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Standard Hope Apartments notification format sent to Telegram. */
export function formatNotificationHtml(title: string, message: string): string {
  return [
    `<b>${escapeHtml(title)}</b>`,
    "",
    escapeHtml(message),
    "",
    `<i>— Hope Apartments</i>`,
  ].join("\n");
}
