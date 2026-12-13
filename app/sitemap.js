import { SITE_URL } from '@/lib/site';
export const dynamic = 'force-static';
export const ROUTES = ['/', '/templates/', '/guide/', '/privacy/'];
export default function sitemap() {
  return ROUTES.map((p, i) => ({ url: SITE_URL + p, changeFrequency: 'monthly', priority: i === 0 ? 1 : 0.7 }));
}
