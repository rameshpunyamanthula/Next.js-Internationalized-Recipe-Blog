import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { getEntries } from "../../lib/contentful";

export default function Recipes({ recipes }) {
  const router = useRouter();
  const { locale } = router;
  const { t } = useTranslation("common");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      const matchesSearch = recipe.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "all" || recipe.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [search, category, recipes]);

  const categories = [
    "all",
    ...new Set(recipes.map((r) => r.category).filter(Boolean)),
  ];

  return (
    <main className="min-h-screen bg-black text-white px-6 py-10">
      <header className="max-w-6xl mx-auto mb-8">
        {/* Language Switcher */}
        <nav className="mb-4 flex gap-3" data-testid="language-switcher">
          <Link href={router.asPath} locale="en">English</Link>
          <Link href={router.asPath} locale="es">Español</Link>
          <Link href={router.asPath} locale="fr">Français</Link>
        </nav>

        <Link
          href="/"
          locale={locale}
          className="inline-block mb-4 px-4 py-1 rounded border border-violet-500 text-violet-400 hover:bg-violet-500 hover:text-black transition text-sm"
        >
          ← Back to home
        </Link>

        <h1 className="text-4xl font-bold mb-4">
          🍽 {t("all_recipes")}
        </h1>

        <input
          data-testid="search-input"
          type="text"
          placeholder={t("search_placeholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full mb-4 p-3 rounded bg-zinc-900 border border-zinc-700"
        />

        <select
          data-testid="category-filter"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full p-3 rounded bg-zinc-900 border border-zinc-700"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "all"
                ? t("all_categories")
                : t(`categories.${cat}`, cat)}
            </option>
          ))}
        </select>
      </header>

      <section
        data-testid="recipes-list"
        className="max-w-6xl mx-auto grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
      >
        {filteredRecipes.map((recipe) => (
          <Link
            key={recipe.id}
            href={`/recipes/${recipe.slug}`}
            locale={locale}
            data-testid="recipe-card"
          >
            <article className="rounded-xl bg-zinc-900 overflow-hidden hover:shadow-xl transition">
              {recipe.image && (
                <div className="relative h-48">
                  <Image
                    src={`https:${recipe.image}`}
                    alt={recipe.title}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              <div className="p-5">
                <h2 className="text-xl font-semibold">
                  {recipe.title}
                </h2>

                <p className="text-gray-400 text-sm mt-2">
                  {recipe.description}
                </p>
              </div>
            </article>
          </Link>
        ))}
      </section>
    </main>
  );
}

/* ✅ REQUIRED FIXES ONLY */
export async function getStaticProps({ locale }) {
  const contentfulLocale =
    locale === "es"
      ? "es"
      : locale === "fr"
      ? "fr"
      : "en-US";

  const raw = await getEntries("pageBlogPost", contentfulLocale);

  const recipes = raw.map((item) => ({
    id: item.sys.id,
    title: item.fields.title || "",
    description: item.fields.description || "",
    slug: item.fields.slug,
    image: item.fields.featuredImage?.fields?.file?.url || null,

    // ✅ NORMALIZE category to translation key
    category: item.fields.category
      ? item.fields.category.toLowerCase().replace(/\s+/g, "")
      : "uncategorized",
  }));

  return {
    props: {
      recipes,
      ...(await serverSideTranslations(locale, ["common"])),
    },
    revalidate: 60,
  };
}