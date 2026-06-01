import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://why-socheezy.vercel.app';

  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/cart`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/checkout`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${baseUrl}/order-history`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.6 },
    { url: `${baseUrl}/admin`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.1 },
    { url: `${baseUrl}/admin/orders`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.1 },
    { url: `${baseUrl}/admin/menu`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.1 },
    { url: `${baseUrl}/admin/settings`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.1 },
  ];
}
