import fs from "node:fs/promises";
import path from "node:path";

const API_BASE_URL = "https://tamreed2-api.runasp.net";
const SITE_URL = "https://tamreed2-bu6l.vercel.app";
const DIST_DIRECTORY = path.resolve("dist");
const DEFAULT_IMAGE = `${SITE_URL}/images/tamreed-hero-family.png`;

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function cleanText(value, fallback = "") {
  if (typeof value !== "string") return fallback;

  const result = value.replace(/\s+/g, " ").trim();
  return result || fallback;
}

function absoluteImageUrl(value) {
  const image = cleanText(value);

  if (!image) return DEFAULT_IMAGE;

  try {
    return new URL(image, API_BASE_URL).href;
  } catch {
    return DEFAULT_IMAGE;
  }
}

function safeRouteSegment(value) {
  const segment = String(value ?? "");

  if (!/^[a-zA-Z0-9_-]+$/.test(segment)) {
    throw new Error(`Unsafe route segment received from API: ${segment}`);
  }

  return segment;
}

function replaceMeta(html, attribute, key, content) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const matcher = new RegExp(
    `<meta\\b(?=[^>]*\\b${attribute}=["']${escapedKey}["'])[^>]*>`,
    "gi"
  );

  const tag = `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`;

  if (matcher.test(html)) {
    matcher.lastIndex = 0;
    return html.replace(matcher, tag);
  }

  return html.replace("</head>", `  ${tag}\n  </head>`);
}

function replaceCanonical(html, canonicalUrl) {
  const matcher = /<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/gi;
  const tag = `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`;

  if (matcher.test(html)) {
    matcher.lastIndex = 0;
    return html.replace(matcher, tag);
  }

  return html.replace("</head>", `  ${tag}\n  </head>`);
}

function createPageHtml(baseHtml, page) {
  const canonicalUrl = `${SITE_URL}${page.route}`;
  const title = cleanText(page.title, "Tamreed | Professional Home Healthcare");
  const description = cleanText(
    page.description,
    "Professional home healthcare services from Tamreed."
  );
  const image = absoluteImageUrl(page.image);
  const robots = page.private ? "noindex, nofollow" : "index, follow";

  let html = baseHtml;

  html = html.replace(
    /<html\b([^>]*)>/i,
    '<html lang="en" dir="ltr">'
  );

  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(title)}</title>`
  );

  html = replaceCanonical(html, canonicalUrl);

  const metadata = [
    ["name", "description", description],
    ["name", "robots", robots],
    ["property", "og:type", page.type || "website"],
    ["property", "og:site_name", "Tamreed"],
    ["property", "og:title", title],
    ["property", "og:description", description],
    ["property", "og:url", canonicalUrl],
    ["property", "og:image", image],
    ["name", "twitter:card", "summary_large_image"],
    ["name", "twitter:title", title],
    ["name", "twitter:description", description],
    ["name", "twitter:image", image],
  ];

  for (const [attribute, key, value] of metadata) {
    html = replaceMeta(html, attribute, key, value);
  }

  return html;
}

async function fetchPublicData(endpoint) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    throw new Error(`${endpoint} returned HTTP ${response.status}`);
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error(`${endpoint} did not return a JSON array.`);
  }

  return data;
}

async function writePage(baseHtml, page) {
  const html = createPageHtml(baseHtml, page);

  const relativeFile =
    page.route === "/"
      ? "index.html"
      : `${page.route.slice(1)}.html`;

  const outputFile = path.join(DIST_DIRECTORY, relativeFile);

  await fs.mkdir(path.dirname(outputFile), { recursive: true });
  await fs.writeFile(outputFile, html, "utf8");

  console.log(`Generated: ${page.route} -> ${relativeFile}`);
}

async function main() {
  console.log("\n========== TAMREED PRERENDER ==========\n");

  const baseHtml = await fs.readFile(
    path.join(DIST_DIRECTORY, "index.html"),
    "utf8"
  );

  const [services, articles] = await Promise.all([
    fetchPublicData("/api/Services"),
    fetchPublicData("/api/Articles"),
  ]);

  console.log(`Active services received: ${services.length}`);
  console.log(`Published articles received: ${articles.length}`);

  const pages = [
    {
      route: "/",
      title: "Tamreed | Professional Home Healthcare",
      description:
        "Tamreed brings compassionate, professional home healthcare services directly to your doorstep. Discover home nursing, physiotherapy, and personalized care.",
      image: DEFAULT_IMAGE,
    },
    {
      route: "/about",
      title: "About Tamreed | Home Healthcare",
      description:
        "Learn about Tamreed and our commitment to compassionate, professional home healthcare and personalized patient care.",
      image: DEFAULT_IMAGE,
    },
    {
      route: "/articles",
      title: "Health Articles & Insights | Tamreed",
      description:
        "Explore helpful health articles, practical advice, and insights about home healthcare, wellness, and patient care.",
      image: DEFAULT_IMAGE,
    },
    {
      route: "/login",
      title: "Login | Tamreed",
      description: "Sign in to your Tamreed account.",
      private: true,
    },
    {
      route: "/register",
      title: "Create Account | Tamreed",
      description: "Create your Tamreed account.",
      private: true,
    },
    {
      route: "/booking",
      title: "Book a Service | Tamreed",
      description: "Book a home healthcare service with Tamreed.",
      private: true,
    },
    {
      route: "/my-bookings",
      title: "My Bookings | Tamreed",
      description: "View your Tamreed bookings.",
      private: true,
    },
    {
      route: "/admin",
      title: "Admin Dashboard | Tamreed",
      description: "Tamreed administration dashboard.",
      private: true,
    },
  ];

  for (const service of services) {
    if (!service?.id) {
      throw new Error("An active service is missing its ID.");
    }

    const id = safeRouteSegment(service.id);
    const name = cleanText(
      service.name || service.title,
      "Home Healthcare Service"
    );

    pages.push({
      route: `/services/${id}`,
      title: `${name} | Tamreed`,
      description: cleanText(
        service.description,
        `Discover ${name} from Tamreed. Professional home healthcare services.`
      ),
      image: service.imageUrl,
    });
  }

  for (const article of articles) {
    if (!article?.slug) {
      throw new Error("A published article is missing its slug.");
    }

    const slug = safeRouteSegment(article.slug);
    const articleTitle = cleanText(
      article.seoTitle || article.title,
      "Health Article | Tamreed"
    );

    pages.push({
      route: `/articles/${slug}`,
      title: articleTitle,
      description: cleanText(
        article.seoDescription || article.excerpt,
        `Read ${articleTitle} on Tamreed's health articles library.`
      ),
      image: article.coverImageUrl,
      type: "article",
    });
  }

  for (const page of pages) {
    await writePage(baseHtml, page);
  }

  console.log("\n========== PRERENDER COMPLETE ==========");
  console.log(`Total generated pages: ${pages.length}`);
}

main().catch((error) => {
  console.error("\nPRERENDER FAILED:");
  console.error(error);
  process.exitCode = 1;
});