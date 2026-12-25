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
      oidc: {
        enabled: true,
        requestPhone: true,
        clientId: process.env.TELEGRAM_OIDC_CLIENT_ID,
        clientSecret: process.env.TELEGRAM_OIDC_CLIENT_SECRET,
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
    },
  },
});
