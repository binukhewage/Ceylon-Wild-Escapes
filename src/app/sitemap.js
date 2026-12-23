import { getPublicDestinations, getPublicTours } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const baseUrl = "https://ceylonwildescapes.com";

  let dynamicPages = [];
  try {
    const [destinations, tours] = await Promise.all([getPublicDestinations(), getPublicTours()]);
    dynamicPages = [
      { url: `${baseUrl}/destinations`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
      ...destinations.map((d) => ({ url: `${baseUrl}/destinations/${d.id}`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 })),
      ...tours.map((t) => ({ url: `${baseUrl}/tours/${t.id}`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 })),
    ];
  } catch {
    // Database unavailable: still return the static pages.
  }

  return [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tours`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/gallery`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/calendar`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.7,
    },
    ...dynamicPages,
  ];
}
