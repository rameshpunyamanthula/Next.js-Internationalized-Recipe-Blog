import { createClient } from "contentful";

const client = createClient({
  space: process.env.CONTENTFUL_SPACE_ID,
  accessToken: process.env.CONTENTFUL_ACCESS_TOKEN,
});

const BASE_URL = "http://localhost:3000";

export async function getServerSideProps({ res }) {
  const locales = ["en", "es", "fr"];

  const response = await client.getEntries({
    content_type: "pageBlogPost",
    select: "fields.slug",
  });

  const slugs = response.items
    .map((item) => item.fields.slug)
    .filter(Boolean);

  const urls = [];

  // Home + recipes pages
  locales.forEach((locale) => {
    urls.push(`${BASE_URL}/${locale}`);
    urls.push(`${BASE_URL}/${locale}/recipes`);
  });

  // Recipe detail pages
  slugs.forEach((slug) => {
    locales.forEach((locale) => {
      urls.push(`${BASE_URL}/${locale}/recipes/${slug}`);
    });
  });

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `
  <url>
    <loc>${url}</loc>
  </url>`
  )
  .join("")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml");
  res.write(sitemap);
  res.end();

  return { props: {} };
}

export default function Sitemap() {
  return null;
}