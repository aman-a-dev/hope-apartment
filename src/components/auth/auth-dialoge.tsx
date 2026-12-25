// Telegram OIDC sign-in helper (client-side).
// Kept at the original path/name; now a proper client module that
// returns users to the dashboard after Telegram authentication.
"use client";

import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";

export async function signInWithTelegram() {
  const { error } = await authClient.signInWithTelegramOIDC({
    callbackURL: "/dashboard",
    errorCallbackURL: "/?auth=error",
  });
  if (error) {
    console.error("Could not start Telegram sign-in:", error.message);
    toast.add({
      title: "Could not start Telegram sign-in",
      description: "Please try again in a moment.",
      type: "error",
    });
  }
}
