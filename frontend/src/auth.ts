import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 12 * 60 * 60 },
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(creds) {
        const email = String(creds?.email ?? "").toLowerCase().trim();
        const password = String(creds?.password ?? "");
        if (!email || !password) return null;
        const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
        if (!user || !user.active) return null;
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) return null;
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          tenantId: user.tenantId ?? null,
        } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.uid = (user as any).id;
        token.role = (user as any).role;
        token.tenantId = (user as any).tenantId;
        token.name = (user as any).name;
        token.email = (user as any).email;
      }
      return token;
    },
    async session({ session, token }) {
      (session as any).user = {
        id: token.uid,
        email: token.email,
        name: token.name,
        role: token.role,
        tenantId: token.tenantId,
      };
      return session;
    },
  },
});

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  tenantId: string | null;
};

export async function requireAuth(): Promise<SessionUser> {
  const session = await auth();
  const u = (session as any)?.user as SessionUser | undefined;
  if (!u) throw new Response(JSON.stringify({ error: "Not authenticated" }), { status: 401 });
  return u;
}

export function requireRole(user: SessionUser, ...roles: string[]) {
  if (user.role === "super_admin") return;
  if (!roles.includes(user.role))
    throw new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 });
}
