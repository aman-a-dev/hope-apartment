import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/lib/prisma";
import { telegram } from "better-auth-telegram";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  plugins: [
    telegram({
      loginWidget: false,
      botToken: process.env.TELEGRAM_BOT_TOKEN,
      oidc: {
        enabled: true,
        requestPhone: true,
        clientId: process.env.TELEGRAM_OIDC_CLIENT_ID,
        clientSecret: process.env.TELEGRAM_OIDC_CLIENT_SECRET,
        /**
         * Telegram OIDC only returns `sub` + standard claims by default —
         * it does NOT populate telegramId/telegramUsername/
         * telegramPhoneNumber. Without this mapper every user would be
         * stored with telegramId = null and Telegram bot notifications
         * (which send to User.telegramId) would never deliver.
         * Prefer the numeric `id` claim when Telegram includes it,
         * fall back to `sub` (which equals the Telegram user id).
         */
        mapOIDCProfileToUser: (claims) => ({
          telegramId: String(claims.id ?? claims.sub),
          telegramUsername: claims.preferred_username ?? null,
          telegramPhoneNumber: claims.phone_number ?? null,
        }),
      },
    }),
  ],
  user: {
    additionalFields: {
      role: {
        type: ["USER", "ADMIN"], // uppercase to match your Prisma enum exactly
        required: false,
        defaultValue: "USER",
        input: false,
      },
      // Required so Better Auth accepts/stores the values returned by
      // mapOIDCProfileToUser. `input: false` prevents clients setting them.
      telegramId: {
        type: "string",
        required: false,
        unique: true,
        input: false,
      },
      telegramUsername: {
        type: "string",
        required: false,
        input: false,
      },
      telegramPhoneNumber: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },
});
