import { createClient } from "contentful";

if (!process.env.CONTENTFUL_SPACE_ID || !process.env.CONTENTFUL_ACCESS_TOKEN) {
  throw new Error("❌ Contentful environment variables are missing");
}

const client = createClient({
  space: process.env.CONTENTFUL_SPACE_ID,
  accessToken: process.env.CONTENTFUL_ACCESS_TOKEN,
});

/**
 * Map Next.js locales to Contentful locales
 * NOTE:
 * Contentful supports ONLY en-US and es
 * fr must fallback to en-US
 */
const localeMap = {
  en: "en-US",
  es: "es",
  fr: "en-US", // ✅ FIX: fallback to English
};

/**
 * Fetch entries safely from Contentful
 * Uses locale passed from Next.js
 */
export async function getEntries(contentType, locale = "en") {
  if (!contentType) {
    console.warn("⚠️ No contentType provided to getEntries()");
    return [];
  }

  const contentfulLocale = localeMap[locale] || "en-US";

  try {
    const response = await client.getEntries({
      content_type: contentType,
      include: 2,
      locale: contentfulLocale,
    });

    return response.items || [];
  } catch (error) {
    console.error(
      `❌ Contentful error for contentType="${contentType}" and locale="${contentfulLocale}"`,
      error?.message || error
    );
    return [];
  }
}