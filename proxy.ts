import { NextRequest, NextResponse } from "next/server"
import { updateSession } from "@/lib/supabase/proxy"

export async function proxy(request: NextRequest) {
  const { supabase, supabaseResponse } = await updateSession(request)

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const url = request.nextUrl.clone()
  const path = url.pathname

  // Redirect /admin to /admin/dashboard
  if (path === "/admin") {
    url.pathname = "/admin/dashboard"
    return NextResponse.redirect(url)
  }

  // Protect /admin routes (except login)
  if (path.startsWith("/admin") && path !== "/admin/login") {
    if (!user) {
      url.pathname = "/admin/login"
      // Preserve search parameters if any, e.g. for redirect back
      url.searchParams.set("redirectedFrom", path)
      return NextResponse.redirect(url)
    }
  }

  // Redirect authenticated user away from /admin/login
  if (path === "/admin/login") {
    if (user) {
      url.pathname = "/admin/dashboard"
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (svg, png, etc.)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
