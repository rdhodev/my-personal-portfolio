import { NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

// Pages a signed-in user may visit before passing 2FA (aal1).
const MFA_PAGES = ["/admin/verify-otp", "/admin/mfa-setup"];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const { claims, response } = await updateSession(req);

  const redirectTo = (path: string) => {
    const url = req.nextUrl.clone();
    url.pathname = path;
    url.search = "";
    const res = NextResponse.redirect(url);
    // Keep any refreshed auth cookies.
    response().cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  };

  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  const email = typeof claims?.email === "string" ? claims.email.toLowerCase() : null;
  const isAdminUser = !!adminEmail && email === adminEmail;
  const hasPassed2FA = claims?.aal === "aal2";

  if (pathname === "/admin/login") {
    return isAdminUser && hasPassed2FA ? redirectTo("/admin/dashboard") : response();
  }

  if (!isAdminUser) {
    return redirectTo("/admin/login");
  }

  if (MFA_PAGES.includes(pathname)) {
    return hasPassed2FA ? redirectTo("/admin/dashboard") : response();
  }

  if (!hasPassed2FA) {
    return redirectTo("/admin/verify-otp");
  }

  return response();
}

export const config = {
  matcher: ["/admin/:path*"],
};
