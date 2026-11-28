import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowUpRight,
  FiCompass,
  FiFileText,
  FiFolder,
  FiRss,
  FiUserCheck,
} from 'react-icons/fi';
import Section from '../atoms/Section';

export interface SitemapEntry {
  label: string;
  path: string;
  description?: string;
  meta?: string;
  external?: boolean;
}

export interface SitemapGroup {
  id: string;
  title: string;
  description: string;
  icon: 'pages' | 'resumes' | 'projects' | 'articles' | 'feeds';
  items: SitemapEntry[];
}

interface SitemapPresenterProps {
  groups: SitemapGroup[];
}

const iconMap: Record<SitemapGroup['icon'], React.ReactNode> = {
  pages: <FiCompass className="w-4 h-4" aria-hidden="true" />,
  resumes: <FiUserCheck className="w-4 h-4" aria-hidden="true" />,
  projects: <FiFolder className="w-4 h-4" aria-hidden="true" />,
  articles: <FiFileText className="w-4 h-4" aria-hidden="true" />,
  feeds: <FiRss className="w-4 h-4" aria-hidden="true" />,
};

const SitemapPresenter: React.FC<SitemapPresenterProps> = ({ groups }) => {
  return (
    <Section id="sitemap-directory">
      <nav aria-label="Site directory" className="space-y-8 max-w-5xl mx-auto w-full">
        {groups.map((group) => (
          <div
            key={group.id}
            className="rounded-xl border border-border-primary bg-bg-secondary p-6 shadow-soft space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border-primary pb-4">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-md bg-bg-tertiary border border-border-primary text-text-secondary">
                  {iconMap[group.icon]}
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-text-primary">{group.title}</h2>
                  <p className="text-xs text-text-secondary">{group.description}</p>
                </div>
              </div>
              <span className="text-2xs font-mono text-text-muted shrink-0">
                {group.items.length} {group.items.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {group.items.map((item) => {
                const cardClassName =
                  'flex flex-col justify-between gap-1.5 rounded-lg border border-border-primary bg-bg-primary p-4 hover:border-border-focus hover:-translate-y-0.5 transition duration-150 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus';

                const innerContent = (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium text-text-primary group-hover:text-accent-primary transition">
                        {item.label}
                      </span>
                      <FiArrowUpRight
                        className="w-4 h-4 text-text-muted group-hover:text-text-primary shrink-0 transition"
                        aria-hidden="true"
                      />
                    </div>
                    {item.description && (
                      <p className="text-xs text-text-secondary line-clamp-2">{item.description}</p>
                    )}
                    <div className="flex items-center justify-between gap-2 pt-1 text-2xs font-mono text-text-muted">
                      <span className="truncate">{item.path}</span>
                      {item.meta && <span className="shrink-0">{item.meta}</span>}
                    </div>
                  </>
                );

                return (
                  <li key={`${group.id}-${item.path}`}>
                    {item.external ? (
                      <a
                        href={item.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cardClassName}
                      >
                        {innerContent}
                      </a>
                    ) : (
                      <Link to={item.path} className={cardClassName}>
                        {innerContent}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </Section>
  );
};

export default SitemapPresenter;
