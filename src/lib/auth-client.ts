import { createAuthClient } from "better-auth/react";
import { telegramClient } from "better-auth-telegram/client";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>(), telegramClient()],
});

export const { useSession } = authClient;
