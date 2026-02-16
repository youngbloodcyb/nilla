import { type NextRequest, NextResponse } from "next/server";

const AUTH_PATH = "/auth";
const SESSION_COOKIE = "better-auth.session_token";

export function proxy(request: NextRequest) {
	const { pathname } = request.nextUrl;
	const hasSession = request.cookies.has(SESSION_COOKIE);

	if (pathname === AUTH_PATH) {
		if (hasSession) {
			return NextResponse.redirect(new URL("/", request.url));
		}
		return NextResponse.next();
	}

	if (!hasSession) {
		return NextResponse.redirect(new URL(AUTH_PATH, request.url));
	}

	return NextResponse.next();
}

export const config = {
	matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
