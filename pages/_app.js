import "../styles/globals.css";
import { appWithTranslation } from "next-i18next";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

function MyApp({ Component, pageProps }) {
  const { locales, locale, asPath } = useRouter();

  return (
    <>
      <Head>
        {/* Global SEO defaults */}
        <title>Recipe Blog</title>
        <meta
          name="description"
          content="A modern recipe and blog platform powered by Contentful and Next.js"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      {/* ✅ REQUIRED: Global Language Switcher */}
      <nav
        data-testid="language-switcher"
        className="w-full bg-black text-white text-sm px-6 py-3 flex gap-4 justify-end"
      >
        {locales.map((lng) => (
          <Link
            key={lng}
            href={asPath}
            locale={lng}
            className={`hover:underline ${
              lng === locale ? "text-violet-400" : ""
            }`}
          >
            {lng.toUpperCase()}
          </Link>
        ))}
      </nav>

      <Component {...pageProps} />
    </>
  );
}

export default appWithTranslation(MyApp);