import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Public routes that never require a session. Everything else (dashboard,
 * /client, case detail, …) is protected and redirects to /login when signed out.
 */
function isPublicPath(pathname: string): boolean {
  if (pathname === "/") return true;
  return (
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/auth") // includes /auth/callback
  );
}

export async function middleware(request: NextRequest) {
  // Public routes (landing, /login, /signup, /auth/*) never need a session.
  // Short-circuit BEFORE creating the Supabase client so these navigations
  // don't block on a getUser() network round-trip — a big latency win for
  // landing → /login / /signup.
  if (isPublicPath(request.nextUrl.pathname)) {
    return NextResponse.next({ request });
  }

  // Start from a pass-through response we can attach refreshed cookies to.
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // IMPORTANT: getUser() validates the JWT with Supabase and refreshes the
  // session cookie on every request. Do not remove — it keeps sessions alive.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Reached only for protected routes (public paths returned early above).
  if (!user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  // Run on every route except Next internals and static asset files.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
