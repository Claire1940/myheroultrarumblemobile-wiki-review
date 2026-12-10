import type { Metadata } from "next";
import { site } from "./site-config";
import { localePath } from "@/i18n/routing";

function configuredOrigin(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return undefined;
  const url = new URL(raw);
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a bare HTTPS origin");
  }
  return url.origin;
}
export const siteUrl = configuredOrigin();
export const previewMode = process.env.SITE_PREVIEW !== "false" || !siteUrl;
export function alternatesFor(path: string, locales: readonly string[]): Record<string, string> {
  return Object.fromEntries([...locales.map(locale => [locale, localePath(locale, path)]), ["x-default", path]]);
}
export function pageMetadata(title: string, description: string, pathname: string, image = "/images/hero.webp", languages?: Record<string, string>): Metadata {
  const url = !previewMode && siteUrl ? siteUrl + pathname : undefined;
  const images = url && siteUrl ? [{ url: siteUrl + image }] : undefined;
  return {
    title, description,
    robots: previewMode ? { index: false, follow: false } : { index: true, follow: true },
    ...(url ? { alternates: { canonical: url, ...(languages && siteUrl ? { languages: Object.fromEntries(Object.entries(languages).map(([locale, path]) => [locale, siteUrl + path])) } : {}) } } : {}),
    openGraph: { type: "website", title, description, siteName: site.brand, ...(url ? { url } : {}), ...(images ? { images } : {}) },
    twitter: { card: "summary_large_image", title, description, ...(images ? { images: images.map(item => item.url) } : {}) },
  };
}
