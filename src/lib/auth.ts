// مسیر: src/lib/auth.ts

import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import type { Adapter } from "next-auth/adapters";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as Adapter,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        identifier: { label: "Email or Mobile", type: "text" },
        password: { label: "Password", type: "password" },
        code: { label: "Code", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.identifier) {
          throw new Error("شناسه کاربری (موبایل یا ایمیل) وارد نشده است.");
        }

        const { identifier, password, code } = credentials;

        // سناریو ۱: ورود با کد SMS (فقط اگر کد وجود داشته باشد)
        if (code) {
          const phone = identifier;
          const verificationToken =
            await prisma.phoneVerificationToken.findUnique({
              where: { phone },
            });

          if (!verificationToken || verificationToken.expires < new Date()) {
            throw new Error("کد تایید نامعتبر یا منقضی شده است.");
          }

          const isCodeValid = await bcrypt.compare(
            code,
            verificationToken.code
          );

          if (!isCodeValid) {
            throw new Error("کد تایید وارد شده صحیح نیست.");
          }

          const user = await prisma.user.findUnique({
            where: { mobileNumber: phone },
          });

          if (!user) {
            throw new Error("کاربری با این شماره یافت نشد.");
          }

          await prisma.phoneVerificationToken.delete({ where: { phone } });
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { password: _, ...userWithoutPassword } = user;
          return userWithoutPassword;

          // سناریو ۲: ورود با رمز عبور (فقط اگر رمز عبور وجود داشته باشد)
        } else if (password) {
          const user = await prisma.user.findFirst({
            where: {
              OR: [{ email: identifier }, { mobileNumber: identifier }],
            },
          });

          if (!user || !user.password) {
            throw new Error("نام کاربری یا رمز عبور اشتباه است.");
          }

          const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
          );

          if (!isPasswordCorrect) {
            throw new Error("نام کاربری یا رمز عبور اشتباه است.");
          }

          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { password: _, ...userWithoutPassword } = user;
          return userWithoutPassword;
        }

        // اگر نه کد و نه رمز عبور ارسال شده بود
        throw new Error("اطلاعات ورود ناقص است.");
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role as Role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth",
    error: "/auth",
  },
  debug: process.env.NODE_ENV === "development",
  secret: process.env.NEXTAUTH_SECRET,
};
