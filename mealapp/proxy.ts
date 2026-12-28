import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Tout sauf fichiers statiques, images, icônes et manifeste
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|api/stripe/|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
