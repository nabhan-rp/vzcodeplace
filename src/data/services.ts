export type ServiceStatus = 'live' | 'development' | 'coming_soon';

export type CodeplaceCategory =
  | 'ai_automation'
  | 'commerce_marketplace'
  | 'saas_starters'
  | 'creative_media'
  | 'developer_utilities';

export type CodeplaceStack =
  | 'react_ts'
  | 'cloudflare_edge'
  | 'nextjs_fullstack'
  | 'php_laravel';

export type ServiceIconName =
  | 'search'
  | 'layout-grid'
  | 'globe'
  | 'pen-line'
  | 'file-up'
  | 'store'
  | 'gamepad-2'
  | 'code-2'
  | 'cloud'
  | 'webhook'
  | 'sparkles'
  | 'mail'
  | 'film'
  | 'music'
  | 'image'
  | 'credit-card'
  | 'graduation-cap'
  | 'database'
  | 'feather'
  | 'smile'
  | 'compass'
  | 'heart-handshake'
  | 'briefcase'
  | 'box'
  | 'palette'
  | 'clapperboard'
  | 'pen-tool'
  | 'clipboard-list'
  | 'file-text'
  | 'presentation'
  | 'table-2'
  | 'calculator'
  | 'trending-up'
  | 'bar-chart-3'
  | 'notebook-pen'
  | 'newspaper'
  | 'git-branch'
  | 'message-square'
  | 'users'
  | 'contact'
  | 'book-open'
  | 'library'
  | 'book-marked'
  | 'layers'
  | 'link-2'
  | 'user-circle'
  | 'wrench'
  | 'megaphone'
  | 'server'
  | 'headphones'
  | 'messages-square'
  | 'shield-alert';

export interface ServiceHighlight {
  label: {
    id: string;
    en: string;
  };
  value: {
    id: string;
    en: string;
  };
}

export interface LicenseTier {
  id: 'personal' | 'commercial' | 'agency';
  name: { id: string; en: string };
  priceLabel: { id: string; en: string };
  projectsLimit: { id: string; en: string };
  summary: { id: string; en: string };
}

export interface ReadmeContent {
  overview: { id: string; en: string };
  requirements: string[];
  envTemplate: string;
  quickstartCommands: string;
}

export interface CodeplaceItem {
  id: string;
  slug: string;
  primaryDomain: string;
  launchUrl: string;
  altDomains?: string[];
  category: CodeplaceCategory;
  stackTags: CodeplaceStack[];
  status: ServiceStatus;
  iconName: ServiceIconName;
  version: string;
  featuredDemo?: boolean;
  name: {
    id: string;
    en: string;
  };
  shortType: {
    id: string;
    en: string;
  };
  description: {
    id: string;
    en: string;
  };
  architectureNotes: {
    id: string;
    en: string;
  };
  deploymentTargets: string[];
  clientDomainPatterns?: string[];
  highlights: ServiceHighlight[];
  licenseTiers: LicenseTier[];
  readme: ReadmeContent;
  sponsor?: string;
}
