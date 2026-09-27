import type { MetadataRoute } from 'next';

const siteUrl = 'https://www.zahidadmission-care.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/dashboard/', '/guardian/', '/teacher/', '/accountant/'],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
