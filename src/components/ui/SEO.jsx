import { useEffect } from "react";
import company from "../../data/company.json";
import { absoluteAsset } from "../../utils/asset.js";

function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
}

function upsertCanonical(href) {
  let element = document.head.querySelector('link[rel="canonical"]');
  if (!element) {
    element = document.createElement("link");
    element.rel = "canonical";
    document.head.appendChild(element);
  }
  element.href = href;
}

export default function SEO({ title, description, image }) {
  const pageTitle = title || company.seo.title;
  const pageDescription = description || company.seo.description;
  const ogImage = absoluteAsset(image || company.hero.image);

  useEffect(() => {
    const configuredOrigin = import.meta.env.VITE_PUBLIC_SITE_URL;
    const siteOrigin = (configuredOrigin || window.location.origin).replace(/\/$/, "");
    const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
    const canonicalUrl = `${siteOrigin}${pathname}`;
    const absoluteImageUrl = ogImage;

    document.title = pageTitle;
    upsertMeta('meta[name="description"]', { name: "description", content: pageDescription });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: pageTitle });
    upsertMeta('meta[property="og:description"]', { property: "og:description", content: pageDescription });
    upsertMeta('meta[property="og:type"]', { property: "og:type", content: "website" });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonicalUrl });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: absoluteImageUrl });
    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
    upsertCanonical(canonicalUrl);
  }, [pageTitle, pageDescription, ogImage]);

  return null;
}
