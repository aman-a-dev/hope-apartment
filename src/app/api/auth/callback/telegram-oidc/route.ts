import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

/**
 * Telegram OIDC callback.
 *
 * Telegram redirects here after login:
 *   /api/auth/callback/telegram-oidc?code=...&state=...
 *
 * Better Auth's OAuth callback logic lives in the catch-all handler
 * (src/app/api/auth/[...all]/route.ts). This specific route exists
 * because the file was previously empty (0 bytes), which shadowed
 * [...all] in Next.js routing — so the `code` was never exchanged
 * for a session and login appeared to hang on this URL.
 *
 * This handler simply delegates to the same Better Auth handler,
 * which validates state, exchanges the code, creates/updates the
 * user (including telegramId via mapOIDCProfileToUser in
 * src/lib/auth.ts), sets the session cookie, and redirects to the
 * callbackURL saved at sign-in ("/dashboard").
 */
export const { GET, POST } = toNextJsHandler(auth);
