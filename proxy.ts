import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Autentikasi custom via localStorage — proxy hanya pass-through
export function proxy(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [],
};
