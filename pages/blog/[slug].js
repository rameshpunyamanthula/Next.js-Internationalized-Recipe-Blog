import { createClient } from "contentful";
import Link from "next/link";
import Head from "next/head";
import Image from "next/image";
import { useRouter } from "next/router";

const client = createClient({
  space: process.env.CONTENTFUL_SPACE_ID,
  accessToken: process.env.CONTENTFUL_ACCESS_TOKEN,
});

export async function getStaticPaths({ locales }) {
  const res = await client.getEntries({
    content_type: "pageBlogPost",
    select: "fields.slug",
  });

  const paths = [];

  res.items.forEach((item) => {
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

export async function getStaticProps({ params }) {
  const res = await client.getEntries({
    content_type: "pageBlogPost",
    "fields.slug": params.slug,
    limit: 1,
  });

  if (!res.items.length) {
    return { notFound: true };
  }

  const post = res.items[0];

  return {
    props: {
      post: {
        title: post.fields.title || "Untitled",
        content: post.fields.content || null,
        featuredImage: post.fields.featuredImage || null,
        slug: post.fields.slug,
      },
    },
    revalidate: 60,
  };
}

export default function BlogPost({ post }) {
  const router = useRouter();
  if (!post) return null;

  const imageUrl = post.featuredImage?.fields?.file?.url;
  const pageUrl = `http://localhost:3000${router.asPath}`;

  const description =
    post.content?.content?.find((b) => b.nodeType === "paragraph")
      ?.content?.[0]?.value || "Recipe details";

  return (
    <>
      <Head>
        <title>{post.title} | Recipe Blog</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={description} />
        {imageUrl && (
          <meta property="og:image" content={`https:${imageUrl}`} />
        )}
      </Head>

      <main className="min-h-screen bg-black text-white">
        {imageUrl && (
          <div className="relative w-full h-[65vh]">
            <Image
              src={`https:${imageUrl}`}
              alt={post.title}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-black" />
          </div>
        )}

        <article className="relative max-w-3xl mx-auto px-6 -mt-40">
          <div className="bg-zinc-900 rounded-3xl p-8 md:p-12 shadow-2xl">
            <Link
              href="/"
              className="inline-block mb-6 text-sm text-violet-400 hover:underline"
            >
              ← Back to home
            </Link>

            {/* ✅ REQUIRED */}
            <h1
              data-testid="recipe-title"
              className="text-3xl md:text-4xl font-bold mb-4"
            >
              {post.title}
            </h1>

            {/* ✅ REQUIRED */}
            <a
              data-testid="social-share-twitter"
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                pageUrl
              )}&text=${encodeURIComponent(post.title)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mb-8 text-sm text-blue-400 hover:underline"
            >
              Share on Twitter
            </a>

            {/* ✅ REQUIRED */}
            <div
              data-testid="recipe-instructions"
              className="space-y-6 text-gray-300 text-lg leading-relaxed"
            >
              {post.content?.content?.map((block, i) => {
                if (block.nodeType !== "paragraph") return null;
                return <p key={i}>{block.content?.[0]?.value}</p>;
              })}
            </div>
          </div>
        </article>
      </main>
    </>
  );
}