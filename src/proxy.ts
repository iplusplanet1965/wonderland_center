import { NextResponse, type NextRequest } from "next/server";

/**
 * Legacy product paths preserved from production Worker v39 (wonderlandcenter).
 * All 10 product slugs permanently redirect to the commercial store track (wonderland.expert).
 */
const PRODUCT_REDIRECTS: Record<string, string> = {
  orbilocale: "OrbiLocale",
  ciphercircle: "CipherCircle",
  veilproof: "VeilProof",
  heshell: "HEShell",
  encrymind: "Encrymind",
  slash123: "Slash123",
  slash104: "Slash104",
  eternalmemory: "EternalMemory",
  advancecare: "AdvanceCare",
  seniortravel: "SeniorTravel",
};

const LEGACY_PATH_REDIRECTS: Record<string, string> = {
  "/index.html": "/",
  "/shared/merit-board-and-bridge.html": "/points",
  "/cta": "/volunteer",
  "/cta/": "/volunteer",
  "/cta/index.html": "/volunteer",
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const lowerPath = pathname.toLowerCase();

  // 1. Preserve legacy HTML / CTA paths without breaking external links
  const internalTarget = LEGACY_PATH_REDIRECTS[lowerPath];
  if (internalTarget) {
    const targetUrl = new URL(internalTarget, request.url);
    return NextResponse.redirect(targetUrl, 301);
  }

  // 1b. Preserve product-specific legacy CTA links and their tracking parameters.
  if (request.method === "GET" || request.method === "HEAD") {
    const ctaMatch = /^\/cta\/([a-z0-9]+)\/?$/i.exec(pathname);
    if (ctaMatch) {
      const slug = ctaMatch[1].toLowerCase();
      if (Object.prototype.hasOwnProperty.call(PRODUCT_REDIRECTS, slug)) {
        const product = PRODUCT_REDIRECTS[slug];
        return NextResponse.redirect(
          `https://wonderland.expert/${product}/${request.nextUrl.search}`,
          301,
        );
      }
    }
  }

  // 2. Preserve 10 legacy commercial product 301 redirects -> wonderland.expert
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  if (firstSegment) {
    const canonicalProduct = PRODUCT_REDIRECTS[firstSegment.toLowerCase()];
    if (canonicalProduct) {
      return NextResponse.redirect(`https://wonderland.expert/${canonicalProduct}/`, 301);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|downloads/).*)"],
};
