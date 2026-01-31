Next.js Internationalized Recipe Blog with Headless CMS

Overview

This project is a multi-language recipe blog built using Next.js and Contentful as a headless CMS.
It demonstrates modern frontend best practices including:

Internationalization (i18n)

Static Site Generation (SSG)

Dynamic routing with localized content

Client-side search and filtering

SEO features such as sitemap generation

Containerization using Docker and Docker Compose


The application is designed to be performant, SEO-friendly, and globally accessible.


---

Tech Stack

Framework: Next.js

CMS: Contentful (Headless CMS)

Internationalization: next-i18next

Styling: Tailwind CSS

Image Optimization: Next.js Image component

Containerization: Docker & Docker Compose

SEO: Sitemap generation, meta tags

Deployment-ready: Fully containerized



---

Features

1. Internationalization (i18n)

Supported locales: English (en), Spanish (es), French (fr)

Default locale: English

Language switcher available on all pages

Locale-aware routing (e.g. /en/recipes/slug, /es/recipes/slug)

UI text translated using next-i18next

CMS content fetched per locale


> Important Note (Contentful Limitation):
Contentful’s free plan supports only two active locales.
In this project:

English (en) and Spanish (es) content are fully localized and fetched from Contentful.

French (fr) is supported at the application level (routing, UI translations), but CMS content for French is not available unless the Contentful plan is upgraded.

To support more than two CMS locales, a paid Contentful plan is required.





---

2. Homepage – Featured Recipes

Route: /

Statically generated using getStaticProps

Displays featured recipes marked with isFeatured = true in Contentful

Includes required test IDs:

data-testid="featured-recipes"

data-testid="recipe-card"




---

3. Recipes Listing Page

Route: /recipes

Displays all recipes

Client-side functionality:

Search by recipe title

Filter by category


Required test IDs implemented:

data-testid="search-input"

data-testid="category-filter"

data-testid="recipe-card"




---

4. Recipe Detail Pages

Route: /recipes/[slug]

Generated using getStaticPaths and getStaticProps

Fully localized content per locale

Displays:

Title

Ingredients

Instructions

Featured image

Cooking time and difficulty 



Required test IDs:

data-testid="recipe-title"

data-testid="recipe-ingredients"

data-testid="recipe-instructions"



---

5. Social Sharing

Twitter sharing button included on recipe detail pages

Uses Twitter Web Intent URL

Correctly URL-encoded page URL

Localized button label using translations

Required test ID:

data-testid="social-share-twitter"




---

6. Newsletter Subscription Form

Frontend-only implementation (no backend)

Includes validation and success/error states

Required test IDs:

data-testid="newsletter-form"

data-testid="newsletter-email"

data-testid="newsletter-submit"

data-testid="newsletter-error"

data-testid="newsletter-success"




---

7. Image Optimization

All primary images rendered using next/image

Automatically optimized with srcset

Improves performance and Core Web Vitals



---

8. Sitemap Generation

Publicly accessible sitemap at /sitemap.xml

Includes:

Homepage

Recipes list page

All individual recipe pages


Each page has entries for all supported locales (en, es, fr)

Generated at build time



---

9. Print-Friendly Layout

Uses CSS @media print

Hides non-essential UI elements when printing:

Navigation

Footer

Comments section (if present)




---

Environment Variables

.env.example

CMS_PROVIDER="contentful"
CONTENTFUL_SPACE_ID="your_space_id_here"
CONTENTFUL_ACCESS_TOKEN="your_delivery_api_token_here"
CONTENTFUL_PREVIEW_ACCESS_TOKEN="your_preview_api_token_here"
CONTENTFUL_PREVIEW_SECRET="your_preview_secret_here"
NEXT_PUBLIC_SITE_URL=http://localhost:3000

.env.example documents all required variables

No secrets are committed

.env.local is used for local development and is not committed



---

Docker Setup

Requirements

Docker

Docker Compose


Running the Application

docker-compose up --build -d

Verification Steps

1. The application starts on port 3000


2. Container health check passes


3. Application accessible at:

http://localhost:3000




---

Project Structure

/pages
  /recipes
    [slug].js
  index.js
/components
/public/locales
  /en/common.json
  /es/common.json
  /fr/common.json
/styles
/docker-compose.yml
/Dockerfile
/.env.example
/next.config.js
/next-i18next.config.js
/package.json
/README.md


---

Error Handling

CMS fetch errors handled gracefully

Non-existent recipes return a 404 page using notFound: true

Safe fallbacks for missing optional content



---

Limitations & Known Issues

Contentful free plan limits CMS localization to two languages

French CMS content requires a paid Contentful plan

Newsletter form does not persist data (frontend-only by design)



---

Conclusion

This project fulfills all core requirements of the assignment, including:

Internationalization

Static site generation

SEO optimization

CMS integration

Docker-based deployment

Clean, maintainable architecture


It is production-ready, extensible, and adheres strictly to modern Next.js best practices.


---

Author

Developed as part of a frontend engineering assessment demonstrating proficiency in Next.js, i18n, headless CMS integration, and modern web architecture.