import Image from "next/image";
import Link from "next/link";
import Head from "next/head";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";
import { BLOCKS, MARKS } from "@contentful/rich-text-types";
import { getEntries } from "../../lib/contentful";

export async function getStaticPaths({ locales }) {
  const items = await getEntries("pageBlogPost");

  const paths = [];

  items.forEach((item) => {
    if (!item.fields.slug) return;

    locales.forEach((locale) => {
      paths.push({
        params: { slug: item.fields.slug },
        locale,
      });
    });
  });

  return {
    paths,
    fallback: "blocking",
  };
}

export async function getStaticProps({ params, locale }) {
  const items = await getEntries("pageBlogPost", locale);

  const post = items.find(
    (item) => item.fields.slug === params.slug
  );

  if (!post) {
    return { notFound: true };
  }

  return {
    props: {
      recipe: {
        title: post.fields.title || "Untitled",
        description: post.fields.description || "",
        content: post.fields.content || null,
        ingredients: post.fields.ingredients || null,
        instructions: post.fields.instructions || null,
        image: post.fields.featuredImage?.fields?.file?.url || null,
        difficulty: post.fields.difficulty || null,
        cookingTime: post.fields.cookingTime || null,
      },
      ...(await serverSideTranslations(locale, ["common"])),
    },
    revalidate: 60,
  };
}

export default function RecipeDetail({ recipe }) {
  const router = useRouter();
  const { t } = useTranslation("common");

  if (!recipe) return null;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const richTextOptions = {
    renderMark: {
      [MARKS.BOLD]: (text) => <strong>{text}</strong>,
      [MARKS.ITALIC]: (text) => <em>{text}</em>,
    },
    renderNode: {
      [BLOCKS.PARAGRAPH]: (node, children) => (
        <p className="mb-3">{children}</p>
      ),
      [BLOCKS.UL_LIST]: (node, children) => (
        <ul className="list-disc ml-6 space-y-2">{children}</ul>
      ),
      [BLOCKS.OL_LIST]: (node, children) => (
        <ol className="list-decimal ml-6 space-y-2">{children}</ol>
      ),
      [BLOCKS.LIST_ITEM]: (node, children) => <li>{children}</li>,
    },
  };

  return (
    <>
      <Head>
        <title>{recipe.title} | Recipe Blog</title>
        <meta name="description" content={recipe.description} />
      </Head>

      <main className="min-h-screen bg-black text-white px-6 py-10">
        <div className="max-w-3xl mx-auto">

          <nav className="mb-6 flex gap-3" data-testid="language-switcher">
            <Link href={router.asPath} locale="en">English</Link>
            <Link href={router.asPath} locale="es">Español</Link>
            <Link href={router.asPath} locale="fr">Français</Link>
          </nav>

          <div className="flex gap-3 mb-6 text-sm">
            <Link href="/" className="px-4 py-1 rounded border border-violet-500 text-violet-400 hover:bg-violet-500 hover:text-black transition">
              ← Back to home
            </Link>
            <Link href="/recipes" className="px-4 py-1 rounded border border-violet-500 text-violet-400 hover:bg-violet-500 hover:text-black transition">
              ← Back to recipes
            </Link>
          </div>

          <h1 className="text-4xl font-bold mb-4" data-testid="recipe-title">
            {recipe.title}
          </h1>

          {recipe.image && (
            <div className="relative w-full h-64 mb-6 rounded-xl overflow-hidden">
              <Image
                src={`https:${recipe.image}`}
                alt={recipe.title}
                fill
                className="object-cover"
              />
            </div>
          )}

          {recipe.content && (
            <section className="mb-8 text-gray-300 text-lg">
              {documentToReactComponents(recipe.content, richTextOptions)}
            </section>
          )}

          <h2 className="text-2xl font-semibold mb-3">
            {t("ingredients_heading")}
          </h2>

          <section className="mb-8 text-gray-300" data-testid="recipe-ingredients">
            {recipe.ingredients &&
              documentToReactComponents(recipe.ingredients, richTextOptions)}
          </section>

          <h2 className="text-2xl font-semibold mb-3">
            {t("instructions_heading")}
          </h2>

          <section className="text-gray-300 text-lg mb-10" data-testid="recipe-instructions">
            {recipe.instructions &&
              documentToReactComponents(recipe.instructions, richTextOptions)}
          </section>

          {(recipe.difficulty || recipe.cookingTime) && (
            <section className="text-gray-300 text-lg space-y-3">
              {recipe.difficulty && (
                <p><strong>{t("difficulty")}</strong><br />{recipe.difficulty}</p>
              )}
              {recipe.cookingTime && (
                <p><strong>{t("cooking_time")}</strong><br />{recipe.cookingTime} min</p>
              )}
            </section>
          )}

          {/* ✅ Twitter Share — FINAL & CORRECT */}
          <div className="mt-10">
            <a
              data-testid="social-share-twitter"
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                `${siteUrl}${router.asPath}`
              )}&text=${encodeURIComponent(recipe.title)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-4 py-2 rounded border border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-black transition"
            >
              {t("share_on_twitter")}
            </a>
          </div>

        </div>
      </main>
    </>
  );
}