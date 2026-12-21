import type { MetadataRoute } from "next"

function siteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL
  const fallback = "http://localhost:3000"
  if (!raw) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Missing environment variable NEXT_PUBLIC_SITE_URL. Add it to .env.local and restart the dev server."
      )
    }
    return fallback
  }
  try {
    new URL(raw)
  } catch {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        `Invalid environment variable NEXT_PUBLIC_SITE_URL: "${raw}" is not a valid URL.`
      )
    }
    return fallback
  }
  return raw
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/login"],
    },
    sitemap: `${siteOrigin()}/sitemap.xml`,
  }
}
