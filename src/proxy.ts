import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

function redirectWithCookies(url: URL, sourceResponse: NextResponse) {
  const redirectResponse = NextResponse.redirect(url);
  sourceResponse.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });
  return redirectResponse;
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Let auth API routes and OAuth/email confirmation callback own their cookie mutations directly.
  if (pathname.startsWith("/api/auth/") || pathname === "/auth/callback") {
    return NextResponse.next({ request });
  }

  const { response, user } = await updateSession(request);

  if (pathname.startsWith("/auth/")) {
    if (user && (pathname === "/auth/login" || pathname === "/auth/register")) {
      const workspaceUrl = request.nextUrl.clone();
      workspaceUrl.pathname = "/workspace";
      workspaceUrl.search = "";
      return redirectWithCookies(workspaceUrl, response);
    }
    return response;
  }

  const publicRoutes = ["/", "/prototypes"];
  if (publicRoutes.includes(pathname)) return response;

  if (!user) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/auth/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", pathname);
    return redirectWithCookies(loginUrl, response);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
