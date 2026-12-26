import { createAuthClient } from "better-auth/react";
import { telegramClient } from "better-auth-telegram/client";
import { inferAdditionalFields, phoneNumberClient } from "better-auth/client/plugins";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  plugins: [phoneNumberClient(), inferAdditionalFields<typeof auth>(), telegramClient()],
});

export const { useSession } = authClient;
