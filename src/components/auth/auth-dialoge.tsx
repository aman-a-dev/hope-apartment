// telegram-oidc-button.ts
import { authClient } from "@/lib/auth-client";

export async function signInWithTelegram() {
  const { error } = await authClient.signInWithTelegramOIDC({
    callbackURL: "/profile", // where to go after signing in
    errorCallbackURL: "/auth", // where to go if sign-in fails
  });
  if (error) {
    console.error("Could not start Telegram sign-in:", error.message);
  }
}