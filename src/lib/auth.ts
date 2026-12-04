import { NextAuthOptions, User } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { verifyTelegramAuth, verifyTelegramInitData } from "@/lib/telegram-auth";
import type { Role } from "@prisma/client";

interface ExtendedUser extends User {
  role: Role;
  phone: string | null;
  branchId: string | null;
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        identifier: { label: "Phone or Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.identifier || !credentials?.password) return null;

        // Customers log in by phone. Email lookup is kept only for staff/admin
        // accounts (e.g. admin@example.com) — triggered when the input contains "@".
        const isEmail = credentials.identifier.includes("@");

        const user = await prisma.user.findFirst({
          where: isEmail
            ? { email: credentials.identifier }
            : { phone: credentials.identifier },
        });

        if (!user || !user.passwordHash) return null;
        if (!user.isActive) return null;

        const isValid = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          branchId: user.branchId,
        };
      },
    }),

    // Telegram Login Widget — verifies the signed payload, then finds or
    // creates a CUSTOMER by telegramId. Does not affect the credentials flow
    // used by staff/admin above.
    CredentialsProvider({
      id: "telegram",
      name: "Telegram",
      credentials: {
        id: { type: "text" },
        first_name: { type: "text" },
        last_name: { type: "text" },
        username: { type: "text" },
        photo_url: { type: "text" },
        auth_date: { type: "text" },
        hash: { type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.id || !credentials?.hash || !credentials?.auth_date) return null;

        const botToken = process.env.TELEGRAM_BOT_TOKEN;
        if (!botToken) return null;
        if (!verifyTelegramAuth(credentials as Record<string, string>, botToken)) return null;

        const telegramId = String(credentials.id);
        let user = await prisma.user.findUnique({ where: { telegramId } });

        if (!user) {
          const name =
            [credentials.first_name, credentials.last_name].filter(Boolean).join(" ").trim() ||
            credentials.username ||
            "Telegram foydalanuvchi";
          user = await prisma.user.create({
            data: {
              telegramId,
              name,
              image: credentials.photo_url || null,
              role: "CUSTOMER",
              isActive: true,
            },
          });
        }

        if (!user.isActive) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          branchId: user.branchId,
        };
      },
    }),

    // Telegram Mini App — verifies signed initData (WebAppData HMAC) and
    // finds/creates a CUSTOMER by telegramId. Enables seamless in-app login.
    CredentialsProvider({
      id: "telegram-miniapp",
      name: "Telegram Mini App",
      credentials: {
        initData: { type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.initData) return null;

        const botToken = process.env.TELEGRAM_BOT_TOKEN;
        if (!botToken) return null;

        const { valid, user: tgUser } = verifyTelegramInitData(credentials.initData, botToken);
        if (!valid || !tgUser?.id) return null;

        const telegramId = String(tgUser.id);
        let user = await prisma.user.findUnique({ where: { telegramId } });

        if (!user) {
          const name =
            [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ").trim() ||
            tgUser.username ||
            "Telegram foydalanuvchi";
          user = await prisma.user.create({
            data: {
              telegramId,
              name,
              image: tgUser.photo_url || null,
              role: "CUSTOMER",
              isActive: true,
            },
          });
        }

        if (!user.isActive) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          branchId: user.branchId,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as ExtendedUser;
        token.id = u.id;
        token.role = u.role;
        token.phone = u.phone;
        token.branchId = u.branchId;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
        session.user.phone = token.phone as string | null;
        session.user.branchId = token.branchId as string | null;
      }
      return session;
    },
  },
};
