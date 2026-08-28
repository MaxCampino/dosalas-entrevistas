import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

const ADMIN_DOMAIN = "@dosalas.cl";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/",
  },
  callbacks: {
    async jwt({ token }) {
      if (token.email) {
        token.isAdmin = token.email.toLowerCase().endsWith(ADMIN_DOMAIN);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.isAdmin = Boolean(token.isAdmin);
      }
      return session;
    },
  },
});
