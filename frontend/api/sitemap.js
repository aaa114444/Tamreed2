const API_BASE_URL = "https://tamreed2-api.runasp.net";
const WEBSITE_URL = "https://tamreed2-bu6l.vercel.app";

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function createUrl(location, lastModified, changeFrequency, priority) {
  const lastmod = lastModified
    ? new Date(lastModified)
    : null;

  const validLastmod =
    lastmod && !Number.isNaN(lastmod.getTime())
      ? `<lastmod>${lastmod.toISOString()}</lastmod>`
      : "";

  return [
    "<url>",
    `<loc>${escapeXml(location)}</loc>`,
    validLastmod,
    `<changefreq>${changeFrequency}</changefreq>`,
    `<priority>${priority}</priority>`,
    "</url>",
  ].filter(Boolean).join("");
}

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).send("Method Not Allowed");
  }

  try {
    const [servicesResponse, articlesResponse] = await Promise.all([
      fetch(`${API_BASE_URL}/api/Services`),
      fetch(`${API_BASE_URL}/api/Articles`),
    ]);

    if (!servicesResponse.ok || !articlesResponse.ok) {
      throw new Error("The public API did not return all sitemap data.");
    }

    const [services, articles] = await Promise.all([
      servicesResponse.json(),
      articlesResponse.json(),
    ]);

    if (!Array.isArray(services) || !Array.isArray(articles)) {
      throw new Error("Unexpected sitemap API response.");
    }

    const urls = [
      createUrl(`${WEBSITE_URL}/`, null, "weekly", "1.0"),
      createUrl(`${WEBSITE_URL}/articles`, null, "daily", "0.8"),
    ];

    for (const service of services) {
      if (!service.id) continue;

      urls.push(
        createUrl(
          `${WEBSITE_URL}/services/${encodeURIComponent(service.id)}`,
          service.createdAtUtc,
          "monthly",
          "0.8"
        )
      );
    }

    for (const article of articles) {
      if (!article.slug) continue;

      urls.push(
        createUrl(
          `${WEBSITE_URL}/articles/${encodeURIComponent(article.slug)}`,
          article.updatedAtUtc || article.publishedAtUtc,
          "monthly",
          "0.7"
        )
      );
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls,
      "</urlset>",
    ].join("");

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=600"
    );

    if (req.method === "HEAD") {
      return res.status(200).send("");
    }

    return res.status(200).send(xml);
  } catch (error) {
    console.error("Sitemap generation failed:", error);

    return res.status(502).send(
      "Unable to generate sitemap because the public API is unavailable."
    );
  }
}
