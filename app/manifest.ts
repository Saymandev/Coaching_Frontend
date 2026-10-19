import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Zahid Admission Care',
    short_name: 'ZAC',
    description: 'Classes, exams, and results for Zahid Admission Care students.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#0a0a0a',
    theme_color: '#10b981',
    icons: [
      {
        src: '/icon-192.png?v=20261019',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png?v=20261019',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
