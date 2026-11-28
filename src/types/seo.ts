export interface SeoPageConfig {
  title: string;
  description: string;
  keywords?: string;
}

export interface SeoConfig {
  siteUrl?: string;
  default: SeoPageConfig;
  projects: SeoPageConfig;
  experience: SeoPageConfig;
  articles: SeoPageConfig;
  timeline: SeoPageConfig;
  certificates: SeoPageConfig;
  contact: SeoPageConfig;
  resume?: SeoPageConfig;
  sitemap?: SeoPageConfig;
  notFound: SeoPageConfig & { buttonText: string };
}
