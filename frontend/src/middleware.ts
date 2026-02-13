import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    // We can't access localStorage in middleware (it runs on server/edge)
    // But we can check for cookies or just let the client-side protection handle it
    // for a simple implementation. 
    // However, for a "premium" feel, we should avoid flashing protected content.
    // Since we're using Zustand with persist (localStorage), real auth check happens on client.
    // We'll skip server-side redirect for now and rely on client-side check in the dashboard page
    // or we could set a cookie on login.

    // For this specific request, since we are using Zustand persist which is client-side only,
    // we cannot check auth state here. We will handle protection in the page components.
    // But I'll leave this file here as requested in the plan, maybe for future cookie implementation.

    return NextResponse.next();
}

export const config = {
    matcher: "/dashboard/:path*",
};
