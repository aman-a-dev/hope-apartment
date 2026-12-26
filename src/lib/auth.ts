import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/lib/prisma";
import { telegram } from "better-auth-telegram";
import { phoneNumber } from "better-auth/plugins"
import { sendWhatsAppOTP } from "./whatsapp"

/**
 * Extract Telegram identity from OIDC claims (id_token).
 * `sub` is the Telegram user id; `id` (when present) is the numeric id.
 * `preferred_username` / `phone_number` require the profile/phone scopes.
 */
function telegramIdentityFromClaims(claims: {
  sub?: string;
  id?: number | string;
  preferred_username?: string | null;
  phone_number?: string | null;
}): { telegramId: string | null; telegramUsername: string | null; telegramPhoneNumber: string | null } {
  return {
    telegramId: claims.id != null ? String(claims.id) : claims.sub ?? null,
    telegramUsername: claims.preferred_username ?? null,
    telegramPhoneNumber: claims.phone_number ?? null,
  };
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  plugins: [
    phoneNumber({
      otpLength: 6,
      expiresIn: 300,
      allowedAttempts: 3,

      sendOTP: async ({ phoneNumber, code }) => {
        await sendWhatsAppOTP(phoneNumber, code);
      },

      signUpOnVerification: {
        getTempEmail: (phoneNumber) =>
          `${phoneNumber.replace("+", "")}@whatsapp.com`,

        getTempName: (phoneNumber) => phoneNumber,
      },
    }),
    telegram({
      loginWidget: false,
      botToken: process.env.TELEGRAM_BOT_TOKEN,
      oidc: {
        enabled: true,
        requestPhone: true,
        // Explicit scopes: openid + profile (name, picture,
        // preferred_username) + phone (phone_number). Without these the
        // id_token carries only `sub`, so username/phone never arrive.
        scopes: ["profile", "phone"],
        clientId: process.env.TELEGRAM_OIDC_CLIENT_ID,
        clientSecret: process.env.TELEGRAM_OIDC_CLIENT_SECRET,
        mapOIDCProfileToUser: (claims) => telegramIdentityFromClaims(claims),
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
  databaseHooks: {
    session: {
      create: {
        after: async (session) => {
          try {
            const account = await prisma.account.findFirst({
              where: { userId: session.userId, providerId: "telegram-oidc" },
              orderBy: { createdAt: "desc" },
              select: { idToken: true, accountId: true },
            });
            if (!account) return;

            let claims: Record<string, unknown> | null = null;
            if (account.idToken) {
              try {
                const payload = account.idToken.split(".")[1];
                claims = JSON.parse(
                  Buffer.from(payload, "base64url").toString("utf8"),
                ) as Record<string, unknown>;
              } catch {
                claims = null;
              }
            }

            const identity = telegramIdentityFromClaims({
              sub: account.accountId,
              id: (claims?.id as number | string | undefined) ?? undefined,
              preferred_username: (claims?.preferred_username as string | null | undefined) ?? null,
              phone_number: (claims?.phone_number as string | null | undefined) ?? null,
            });
            if (!identity.telegramId && !identity.telegramUsername && !identity.telegramPhoneNumber) {
              return;
            }

            const existing = await prisma.user.findUnique({
              where: { id: session.userId },
              select: { telegramId: true, telegramUsername: true, telegramPhoneNumber: true },
            });
            if (!existing) return;

            await prisma.user.update({
              where: { id: session.userId },
              data: {
                telegramId: identity.telegramId ?? existing.telegramId,
                telegramUsername: identity.telegramUsername ?? existing.telegramUsername,
                telegramPhoneNumber: identity.telegramPhoneNumber ?? existing.telegramPhoneNumber,
              },
            });
          } catch (error) {
            console.error("[auth] failed to sync Telegram identity", error);
          }
        },
      },
    },
  },
});
