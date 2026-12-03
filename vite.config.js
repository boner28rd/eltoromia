import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const defaultPublicOrigin = "https://eltoromia.co.uk";

function seoFilesPlugin({ root, siteOrigin, isIndexable }) {
  const company = JSON.parse(readFileSync(resolve(root, "src/data/company.json"), "utf8"));
  const seoPages = JSON.parse(readFileSync(resolve(root, "src/data/seo-pages.json"), "utf8"));
  const weekdayNames = {
    Monday: "https://schema.org/Monday",
    Tuesday: "https://schema.org/Tuesday",
    Wednesday: "https://schema.org/Wednesday",
    Thursday: "https://schema.org/Thursday",
    Friday: "https://schema.org/Friday",
    Saturday: "https://schema.org/Saturday",
    Sunday: "https://schema.org/Sunday",
  };
  const openingHoursSpecification = company.hours
    .filter(({ time }) => time !== "Closed")
    .map(({ day, time }) => {
      const [opens, closes] = time.split(" - ");
      const days = day.split(" - ").map((name) => weekdayNames[name]);

      return {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: days.length === 1 ? days[0] : days,
        opens,
        closes,
      };
    });

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": `${siteOrigin}/#business`,
    name: company.name,
    description: company.description,
    url: `${siteOrigin}/`,
    image: new URL(company.hero.image, `${siteOrigin}/`).href,
    logo: new URL("/favicon.svg", `${siteOrigin}/`).href,
    telephone: `+44${company.phone.replace(/\D/g, "").replace(/^0/, "")}`,
    email: company.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: company.address.town,
      addressRegion: company.address.county,
      addressCountry: "GB",
    },
    areaServed: company.serviceAreas,
    openingHoursSpecification,
  };
  const structuredDataScript = `<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll("<", "\\u003c")}</script>`;

  return {
    name: "eltoromia-seo-files",
    transformIndexHtml(html) {
      const robotsContent = isIndexable ? "index, follow" : "noindex, nofollow";
      return html
        .replace(/<meta name="robots" content="[^"]*"\s*\/>/, `<meta name="robots" content="${robotsContent}" />`)
        .replaceAll(defaultPublicOrigin, siteOrigin)
        .replace("</head>", `  ${structuredDataScript}\n  </head>`);
    },
    closeBundle() {
      const services = JSON.parse(readFileSync(resolve(root, "src/data/services.json"), "utf8"));
      const routes = [
        "/",
        "/about",
        "/contact",
        "/faqs",
        "/projects",
        "/reviews",
        "/services",
        ...services.map(({ slug }) => `/services/${slug}`),
      ];
      const outputDirectory = resolve(root, "dist");
      writeFileSync(resolve(outputDirectory, "route-manifest.json"), JSON.stringify(routes), "utf8");

      const pageMetadata = {
        "/": { ...company.seo, image: company.hero.image },
        "/about": seoPages.about,
        "/contact": seoPages.contact,
        "/faqs": seoPages.faqs,
        "/projects": seoPages.projects,
        "/reviews": seoPages.reviews,
        "/services": seoPages.services,
      };
      for (const service of services) {
        pageMetadata[`/services/${service.slug}`] = {
          title: `${service.title} | Eltoromia Landscaping Services`,
          description: service.shortDescription,
          image: service.heroImage,
        };
      }

      const escapeHtml = (value) => String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
      const indexHtml = readFileSync(resolve(outputDirectory, "index.html"), "utf8");
      for (const route of routes) {
        const metadata = pageMetadata[route];
        if (!metadata) throw new Error(`Missing SEO metadata for route: ${route}`);

        const canonicalUrl = new URL(route, `${siteOrigin}/`).href;
        const socialImageUrl = new URL(metadata.image, `${siteOrigin}/`).href;
        const pageHtml = indexHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(metadata.title)}</title>`)
          .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(metadata.description)}" />`)
          .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`)
          .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escapeHtml(metadata.title)}" />`)
          .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escapeHtml(metadata.description)}" />`)
          .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`)
          .replace(/<meta property="og:image" content="[^"]*"\s*\/>/, `<meta property="og:image" content="${escapeHtml(socialImageUrl)}" />`);

        if (route !== "/") {
          const routeDirectory = resolve(outputDirectory, route.slice(1));
          mkdirSync(routeDirectory, { recursive: true });
          writeFileSync(resolve(routeDirectory, "index.html"), pageHtml, "utf8");
        } else {
          writeFileSync(resolve(outputDirectory, "index.html"), pageHtml, "utf8");
        }
      }

      if (!isIndexable) return;

      const escapeXml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      const urlEntries = routes
        .map((route) => `  <url><loc>${escapeXml(new URL(route, `${siteOrigin}/`).href)}</loc></url>`)
        .join("\n");
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;
      writeFileSync(resolve(outputDirectory, "sitemap.xml"), sitemap, "utf8");

      const robotsFile = resolve(root, "public/robots.txt");
      const robots = readFileSync(robotsFile, "utf8").replace(/\s*Sitemap:.*$/gim, "").trimEnd();
      writeFileSync(resolve(outputDirectory, "robots.txt"), `${robots}\nSitemap: ${siteOrigin}/sitemap.xml\n`, "utf8");
    },
  };
}

export default defineConfig(({ mode }) => {
  const root = process.cwd();
  const env = loadEnv(mode, root, "");
  const configuredSiteOrigin = (env.VITE_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
  const siteOrigin = configuredSiteOrigin || defaultPublicOrigin;
  const isIndexable = env.VITE_SITE_INDEXABLE !== "false";

  return {
    base: env.VITE_BASE || "/",
    define: {
      "import.meta.env.VITE_PUBLIC_SITE_URL": JSON.stringify(siteOrigin),
    },
    plugins: [react(), seoFilesPlugin({ root, siteOrigin, isIndexable })],
  };
});
