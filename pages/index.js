import { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { getEntries } from "../lib/contentful";

export default function Home({ posts = [] }) {
  const { t } = useTranslation("common");
  const { locale } = useRouter();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError(t("newsletter_error"));
      return;
    }

    setSuccess(true);
  };

  return (
    <>
      <Head>
        <title>{t("search_placeholder")} | Recipe Blog</title>
        <meta
          name="description"
          content="Discover delicious recipes, cooking tips, and food inspiration from our modern recipe blog."
        />
      </Head>

      <main className="min-h-screen bg-gradient-to-br from-black via-zinc-900 to-black text-white px-6 py-10">
        <header className="max-w-6xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">
            🍲 {t("search_placeholder")}
          </h1>

          {/* Language Switcher */}
          <nav className="mt-6 flex gap-3" data-testid="language-switcher">
            {["en", "es", "fr"].map((lng) => (
              <Link
                key={lng}
                href="/"
                locale={lng}
                className="px-3 py-1 rounded border border-violet-500 text-violet-400 hover:bg-violet-500 hover:text-black transition text-sm"
              >
                {lng === "en" ? "English" : lng === "es" ? "Español" : "Français"}
              </Link>
            ))}
          </nav>
        </header>

        {/* FEATURED RECIPES */}
        <section
          className="max-w-6xl mx-auto mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
          data-testid="featured-recipes"
        >
          {posts.map((post) => (
            <Link key={post.id} href={`/recipes/${post.slug}`} locale={locale}>
              {/* ✅ REQUIRED */}
              <article
                className="rounded-2xl bg-zinc-900 overflow-hidden hover:shadow-xl transition"
                data-testid="recipe-card"
              >
                <div className="relative h-48">
                  {post.image && (
                    <Image
                      src={`https:${post.image}`}
                      alt={post.title}
                      fill
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="p-6">
                  <h2 className="text-xl font-semibold">{post.title}</h2>
                  <p className="text-gray-400 text-sm mt-2">
                    {post.description}
                  </p>

                  <span className="inline-block mt-4 px-4 py-1 rounded border border-violet-500 text-violet-400 hover:bg-violet-500 hover:text-black transition text-sm">
                    {t("read_more")} →
                  </span>
                </div>
              </article>
            </Link>
          ))}
        </section>

        {/* NEWSLETTER */}
        <section className="max-w-xl mx-auto mt-24 text-center">
          {!success ? (
            <form
              onSubmit={handleSubmit}
              data-testid="newsletter-form"
              className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800"
            >
              <input
                data-testid="newsletter-email"
                type="email"
                placeholder={t("newsletter_placeholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 rounded bg-black border border-zinc-700 mb-4"
              />

              {error && (
                <p data-testid="newsletter-error" className="text-red-400">
                  {error}
                </p>
              )}

              <button
                data-testid="newsletter-submit"
                type="submit"
                className="w-full py-3 rounded bg-violet-600"
              >
                {t("newsletter_button")}
              </button>
            </form>
          ) : (
            <p data-testid="newsletter-success" className="text-green-400">
              ✅ {t("newsletter_success")}
            </p>
          )}
        </section>
      </main>
    </>
  );
}

export async function getStaticProps({ locale }) {
  const rawPosts = await getEntries("pageBlogPost", locale);

  const posts = rawPosts
    .filter((item) => item.fields.isFeatured === true)
    .map((item) => ({
      id: item.sys.id,
      title: item.fields.title || "Untitled",
      description: item.fields.description || "",
      slug: item.fields.slug || "",
      image: item.fields.featuredImage?.fields?.file?.url || null,
    }));

  return {
    props: {
      posts,
      ...(await serverSideTranslations(locale, ["common"])),
    },
    revalidate: 60,
  };
}