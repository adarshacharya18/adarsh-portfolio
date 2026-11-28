import React, { useMemo } from 'react';
import PageWrapper from '../components/organisms/PageWrapper';
import Section from '../components/atoms/Section';
import SitemapPresenter, { type SitemapGroup } from '../components/organisms/SitemapPresenter';
import JsonLd from '../components/atoms/JsonLd';
import useDocumentMetadata from '../hooks/useDocumentMetadata';
import navigationData from '../data/navigation.json';
import projectsData from '../data/projects.json';
import articlesData from '../data/articles.json';
import profileData from '../data/profile.json';
import seoData from '../data/seo.json';
import type { NavigationConfig } from '../types/navigation';
import type { ProjectItem } from '../types/project';
import type { ArticleMeta } from '../types/article';
import type { PersonaContent, Profile } from '../types/profile';
import type { PersonaType } from '../types/persona';
import type { SeoConfig } from '../types/seo';

const Sitemap: React.FC = () => {
  const navigation = navigationData as unknown as NavigationConfig;
  const projects = projectsData as unknown as ProjectItem[];
  const articles = articlesData as unknown as ArticleMeta[];
  const profile = profileData as unknown as Profile;
  const seo = seoData as unknown as SeoConfig;

  const fallbackOrigin = seo.siteUrl || 'https://mriga.adarshacharya.workers.dev';
  const originUrl = typeof window !== 'undefined' ? window.location.origin : fallbackOrigin;

  useDocumentMetadata({
    title: seo.sitemap?.title || 'Sitemap | Developer Portfolio',
    description:
      seo.sitemap?.description ||
      'Structured directory of portfolio pages, engineering case studies, and articles.',
    canonicalUrl: `${originUrl}/sitemap`,
  });

  const groups: SitemapGroup[] = useMemo(() => {
    const personaContentMap = profile.personaContent as Record<PersonaType, PersonaContent>;

    const primaryPages = navigation.links.map((link) => ({
      label: link.label,
      path: link.path,
    }));

    const resumeTracks = (Object.keys(personaContentMap) as PersonaType[])
      .filter((key) => key !== 'overall')
      .map((key) => ({
        label: `${personaContentMap[key].title} Resume`,
        path: `/resume/${key}`,
        description: personaContentMap[key].subTitle,
        meta: key.toUpperCase(),
      }));

    const caseStudies = projects.map((project) => ({
      label: project.title,
      path: `/case-studies/${project.slug}`,
      description: project.problem,
      meta: project.status || project.timeline,
    }));

    const articleEntries = articles.map((article) => ({
      label: article.title,
      path: `/articles/${article.slug}`,
      description: article.excerpt,
      meta: `${article.date} · ${article.readingTime}`,
    }));

    return [
      {
        id: 'primary-pages',
        title: 'Primary Pages',
        description: 'Core navigation routes across the portfolio.',
        icon: 'pages',
        items: primaryPages,
      },
      {
        id: 'resume-tracks',
        title: 'Role-Tailored Resumes',
        description: 'Dedicated resume views calibrated for specific engineering roles.',
        icon: 'resumes',
        items: resumeTracks,
      },
      {
        id: 'case-studies',
        title: 'Engineering Case Studies',
        description: 'Architecture breakdowns, challenges, and production outcomes.',
        icon: 'projects',
        items: caseStudies,
      },
      {
        id: 'articles',
        title: 'Technical Articles & Logs',
        description: 'Deep-dive essays on systems design, databases, and engineering.',
        icon: 'articles',
        items: articleEntries,
      },
      {
        id: 'feeds',
        title: 'Crawlers & Feeds',
        description: 'Machine-readable sitemaps and syndication endpoints.',
        icon: 'feeds',
        items: [
          {
            label: 'XML Sitemap',
            path: '/sitemap.xml',
            description: 'Search engine index covering all routes, case studies, and articles.',
            meta: 'application/xml',
            external: true,
          },
          {
            label: 'Technical Articles RSS Feed',
            path: '/rss.xml',
            description: 'RSS 2.0 feed of published technical articles and engineering logs.',
            meta: 'application/rss+xml',
            external: true,
          },
          {
            label: 'Robots Directives',
            path: '/robots.txt',
            description: 'Crawler access policy and canonical sitemap reference.',
            meta: 'text/plain',
            external: true,
          },
        ],
      },
    ];
  }, [articles, navigation.links, profile.personaContent, projects]);

  const collectionSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: seo.sitemap?.title || 'Portfolio Sitemap',
    description: seo.sitemap?.description,
    url: `${originUrl}/sitemap`,
  };

  return (
    <PageWrapper>
      <JsonLd data={collectionSchema} />
      <Section id="sitemap-header" className="text-center space-y-4">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight">Sitemap</h1>
        <p className="text-text-secondary max-w-2xl mx-auto text-sm">
          {seo.sitemap?.description ||
            'Structured directory of portfolio pages, engineering case studies, technical articles, and XML feeds.'}
        </p>
      </Section>

      <SitemapPresenter groups={groups} />
    </PageWrapper>
  );
};

export default Sitemap;
