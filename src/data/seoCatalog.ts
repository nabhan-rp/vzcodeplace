export interface SeoCatalogItemMeta {
  slug: string;
  name: string;
  primaryDomain: string;
  launchUrl: string;
  version: string;
  status: 'live' | 'development' | 'coming_soon';
  applicationCategory: string;
  operatingSystem: string;
  priceIdr: string;
  title: {
    id: string;
    en: string;
  };
  description: {
    id: string;
    en: string;
  };
}

export interface SeoFaqEntry {
  question: {
    id: string;
    en: string;
  };
  answer: {
    id: string;
    en: string;
  };
}

export const SEO_CANONICAL_HOST = 'codeplace.vz.gay';
export const SEO_CANONICAL_ORIGIN = 'https://codeplace.vz.gay';
export const SEO_OG_IMAGE_URL = 'https://codeplace.vz.gay/og-banner.jpg';

export const SEO_HOME_META = {
  id: {
    title: 'VZ Codeplace — Marketplace Kode Sumber & Demo vz.gay',
    description:
      'Marketplace kode sumber, skrip, dan template edge ekosistem vz.gay. Uji demo langsung *.code.vz.gay, tinjau README, dan pilih lisensi resmi.',
    ogAlt:
      'VZ Codeplace — Marketplace kode sumber dan demo *.code.vz.gay oleh PT Galeri Langkah Bahagia Yuwana (galbay)',
  },
  en: {
    title: 'VZ Codeplace — Source Code Marketplace & Live Demos',
    description:
      'Explore curated source code, scripts, and edge templates on codeplace.vz.gay. Test live *.code.vz.gay demos, inspect READMEs, and license cleanly.',
    ogAlt:
      'VZ Codeplace — Source code marketplace and *.code.vz.gay demos by PT Galeri Langkah Bahagia Yuwana (galbay)',
  },
} as const;

export const SEO_CATALOG_ITEMS: SeoCatalogItemMeta[] = [
  {
    slug: 'omnipostai',
    name: 'OmniPost AI',
    primaryDomain: 'omnipostai.code.vz.gay',
    launchUrl: 'https://omnipostai.code.vz.gay',
    version: '1.4.0',
    status: 'live',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Web, Edge Serverless, Node.js',
    priceIdr: '249000',
    title: {
      id: 'OmniPost AI — Kode Sumber Demo AI | VZ Codeplace',
      en: 'OmniPost AI — AI Content Source Code | VZ Codeplace',
    },
    description: {
      id: 'Kode sumber OmniPost AI di omnipostai.code.vz.gay untuk menyusun dan menjadwalkan konten multi-kanal dengan lisensi resmi serta panduan README.',
      en: 'OmniPost AI source code at omnipostai.code.vz.gay for drafting and scheduling multi-channel content with clean licensing and README guides.',
    },
  },
  {
    slug: 'lensastudio',
    name: 'LensaStudio',
    primaryDomain: 'lensastudio.code.vz.gay',
    launchUrl: 'https://lensastudio.code.vz.gay',
    version: '2.1.0',
    status: 'live',
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web, Edge Static Hosting, S3 Storage',
    priceIdr: '249000',
    title: {
      id: 'LensaStudio — Skrip Galeri Web | VZ Codeplace',
      en: 'LensaStudio — Web Gallery Source Code | VZ Codeplace',
    },
    description: {
      id: 'Aplikasi galeri foto resolusi tinggi LensaStudio di lensastudio.code.vz.gay dengan WebP/AVIF, metadata EXIF, pratinjau demo, dan paket lisensi.',
      en: 'LensaStudio high-resolution photo gallery app at lensastudio.code.vz.gay with WebP/AVIF previews, EXIF metadata, live demo, and license tiers.',
    },
  },
  {
    slug: 'jajanan-selfhosted',
    name: 'Jajanan Online (Self-Hosted Code)',
    primaryDomain: 'demo.jajanan.online',
    launchUrl: 'https://demo.jajanan.online',
    version: '3.2.4',
    status: 'live',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Linux, PHP 8.3, MySQL',
    priceIdr: '399000',
    title: {
      id: 'Jajanan Online Self-Hosted — Kode | VZ Codeplace',
      en: 'Jajanan Online Self-Hosted Script | VZ Codeplace',
    },
    description: {
      id: 'Kode sumber portal toko digital dan reseller Jajanan Online (demo.jajanan.online) untuk instalasi server mandiri lengkap dengan ledger transaksi.',
      en: 'Turnkey self-hosted digital storefront and reseller portal script for Jajanan Online (demo.jajanan.online) with automated payment webhooks.',
    },
  },
  {
    slug: 'wiyataxlms',
    name: 'WiyataxLMS',
    primaryDomain: 'wiyataxlms.orgz.top',
    launchUrl: 'https://wiyataxlms.orgz.top',
    version: '1.3.0',
    status: 'live',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web, Edge Serverless, Static API',
    priceIdr: '249000',
    title: {
      id: 'WiyataxLMS — Kode Sumber Web LMS | VZ Codeplace',
      en: 'WiyataxLMS — Modern Web LMS Code | VZ Codeplace',
    },
    description: {
      id: 'Sistem Manajemen Pembelajaran WiyataxLMS aktif di wiyataxlms.orgz.top (alias wiyataxlms.code.vz.gay) untuk pengelolaan kelas, modul, dan kuis.',
      en: 'Live WiyataxLMS learning portal at wiyataxlms.orgz.top (wiyataxlms.code.vz.gay redirect alias) for class syllabi, quizzes, and progress tracking.',
    },
  },
  {
    slug: 'edge-saas-starter',
    name: 'VZ Edge SaaS Starter',
    primaryDomain: 'saas-kit.code.vz.gay',
    launchUrl: 'https://codeplace.vz.gay/code/edge-saas-starter',
    version: '0.9.2',
    status: 'development',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Edge Serverless, SQL Database',
    priceIdr: '249000',
    title: {
      id: 'VZ Edge SaaS Starter — Boilerplate | VZ Codeplace',
      en: 'VZ Edge SaaS Starter — Edge Kit | VZ Codeplace',
    },
    description: {
      id: 'Boilerplate SaaS Edge modern dengan integrasi Akun VZ OIDC (accounts.vz.gay), basis data SQL, tema Terang/Gelap, serta dukungan dwibahasa ID dan EN.',
      en: 'Multi-tenant Edge SaaS starter featuring VZ Account OIDC (accounts.vz.gay), serverless SQL storage, Light/Dark themes, and ID/EN localization.',
    },
  },
  {
    slug: 'goblog-editorial-kit',
    name: 'Go-Blog Editorial Kit',
    primaryDomain: 'blog-kit.code.vz.gay',
    launchUrl: 'https://codeplace.vz.gay/code/goblog-editorial-kit',
    version: '0.8.5',
    status: 'development',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Next.js, Edge Hosting',
    priceIdr: '249000',
    title: {
      id: 'Go-Blog Editorial Kit — Template | VZ Codeplace',
      en: 'Go-Blog Editorial Kit — Blog Kit | VZ Codeplace',
    },
    description: {
      id: 'Template publikasi artikel Markdown dan blog multi-domain (*.code.vz.gay & *.kaca.blog) dengan routing Host header cepat serta ekspor PDF/Markdown.',
      en: 'Lightweight multi-domain Markdown publishing and blog template (*.code.vz.gay & *.kaca.blog) with host-header routing and PDF/Markdown export.',
    },
  },
  {
    slug: 'linkhub-bio-script',
    name: 'VZ LinkHub Bio Script',
    primaryDomain: 'links-kit.code.vz.gay',
    launchUrl: 'https://codeplace.vz.gay/code/linkhub-bio-script',
    version: '0.9.0',
    status: 'development',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Edge Serverless, Key-Value Store',
    priceIdr: '249000',
    title: {
      id: 'VZ LinkHub Bio Script — Shortlink | VZ Codeplace',
      en: 'VZ LinkHub Bio Script — Edge Links | VZ Codeplace',
    },
    description: {
      id: 'Skrip pemendek tautan dan halaman link-in-bio berlatensi rendah di *.code.vz.gay dengan penyimpanan key-value, generator QR SVG/PNG, serta ekspor analitik.',
      en: 'Low-latency URL shortener and link-in-bio script for *.code.vz.gay powered by edge key-value storage, SVG/PNG QR codes, and CSV analytics export.',
    },
  },
  {
    slug: 'nurdb-vault-starter',
    name: 'NurDB Portable Vault Starter',
    primaryDomain: 'nurdb-kit.code.vz.gay',
    launchUrl: 'https://codeplace.vz.gay/code/nurdb-vault-starter',
    version: '0.2.0',
    status: 'coming_soon',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Browser OPFS, IndexedDB, Edge Serverless',
    priceIdr: '249000',
    title: {
      id: 'NurDB Vault Starter — Skema Lokal | VZ Codeplace',
      en: 'NurDB Vault Starter — Local Schema | VZ Codeplace',
    },
    description: {
      id: 'Cetak biru skema lokal-pertama .nur di nurdb-kit.code.vz.gay untuk persiapan integrasi layanan inti nurdb.vz.gay serta ekspor CSV dan XLSX.',
      en: 'Local-first .nur vault schema starter at nurdb-kit.code.vz.gay prepared for core nurdb.vz.gay ecosystem integration and CSV/XLSX table exports.',
    },
  },
  {
    slug: 'r2-encrypted-vault',
    name: 'S3 & Edge Encrypted Media Vault',
    primaryDomain: 'vault-kit.code.vz.gay',
    launchUrl: 'https://codeplace.vz.gay/code/r2-encrypted-vault',
    version: '0.3.0',
    status: 'coming_soon',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Edge Serverless, S3 Storage, PHP',
    priceIdr: '249000',
    title: {
      id: 'Encrypted Media Vault — Skrip .enc | VZ Codeplace',
      en: 'Encrypted Media Vault — .enc Script | VZ Codeplace',
    },
    description: {
      id: 'Skrip brankas berkas terenkripsi WebCrypto AES-GCM (.enc) ke penyimpanan objek S3 di vault-kit.code.vz.gay selaras standar MyVault myvault.app.vz.gay.',
      en: 'Self-hosted WebCrypto AES-GCM (.enc) encrypted file vault script for S3 object storage at vault-kit.code.vz.gay compatible with myvault.app.vz.gay.',
    },
  },
];

export const SEO_FAQ_ENTRIES: SeoFaqEntry[] = [
  {
    question: {
      id: 'Apa perbedaan domain *.code.vz.gay dengan subdomain lain di vz.gay?',
      en: 'How do *.code.vz.gay domains differ from other subdomains under vz.gay?',
    },
    answer: {
      id: 'Seluruh aplikasi berbasis kode sumber dan skrip ditempatkan di bawah subdomain *.code.vz.gay (seperti lensastudio.code.vz.gay dan omnipostai.code.vz.gay) atau domain kustom terpisah (demo.jajanan.online, wiyataxlms.orgz.top). Subdomain di luar code seperti accounts.vz.gay atau myaccount.vz.gay adalah layanan utama ekosistem vz.gay, dan aplikasi skrip tidak menggunakan apex vz.gay.',
      en: 'All source-code and script applications live under *.code.vz.gay (such as lensastudio.code.vz.gay and omnipostai.code.vz.gay) or dedicated external custom domains (demo.jajanan.online, wiyataxlms.orgz.top). Subdomains outside code—such as accounts.vz.gay or myaccount.vz.gay—represent core vz.gay ecosystem services rather than script listings.',
    },
  },
  {
    question: {
      id: 'Bagaimana cakupan lisensi Personal, Commercial Team, dan Extended / Agency?',
      en: 'What do the Personal, Commercial Team, and Extended / Agency licenses cover?',
    },
    answer: {
      id: 'Lisensi Personal / Self-Hosted berlaku untuk 1 domain aktif non-klien, Commercial Team mencakup hingga 3 domain produksi untuk produk komersial atau tim kecil, dan Extended / Agency memberi hak instalasi ke domain klien tanpa batas beserta panduan arsitektur awal.',
      en: 'Personal / Self-Hosted covers 1 non-client live domain, Commercial Team covers up to 3 production domains for paid products or small teams, and Extended / Agency grants unlimited client deployments plus priority architecture onboarding.',
    },
  },
  {
    question: {
      id: 'Apakah template VZ Codeplace mendukung integrasi Akun VZ (accounts.vz.gay)?',
      en: 'Do VZ Codeplace templates support VZ Account OIDC (accounts.vz.gay)?',
    },
    answer: {
      id: 'Ya. Template SPA di VZ Codeplace menggunakan standar OIDC Authorization Code dengan PKCE (S256) langsung ke accounts.vz.gay, menyimpan token sesi hanya di memori browser, serta terhubung dengan portal profil myaccount.vz.gay.',
      en: 'Yes. VZ Codeplace SPA templates use standard OIDC Authorization Code + PKCE (S256) directly with accounts.vz.gay, keep session tokens strictly in browser memory, and connect cleanly with myaccount.vz.gay.',
    },
  },
  {
    question: {
      id: 'Bagaimana cara mengajukan skrip atau memesan kustomisasi arsitektur?',
      en: 'How can developers submit a script or request custom architecture setup?',
    },
    answer: {
      id: 'Gunakan tombol Ajukan Kode di bilah atas atau Formulir Pengembang untuk mengirim nama proyek, email kontak, tech stack, tautan pratinjau HTTPS, dan model lisensi. Tim VZ Codeplace meninjau kelengkapan README dan kesiapan deployment sebelum dipublikasikan.',
      en: 'Click Submit Code in the top navigation or open the developer form to provide your project name, contact email, tech stack, active HTTPS preview URL, and license model. The VZ Codeplace team reviews README completeness and deployment readiness before publishing.',
    },
  },
];

export function findSeoCatalogItem(slug: string | null | undefined): SeoCatalogItemMeta | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return SEO_CATALOG_ITEMS.find((item) => item.slug === normalized) ?? null;
}

export function buildHomeJsonLd(origin: string = SEO_CANONICAL_ORIGIN): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        name: 'VZ Codeplace',
        alternateName: 'codeplace.vz.gay',
        url: `${origin}/`,
        inLanguage: ['id', 'en'],
        publisher: {
          '@id': 'https://vz.gay/#org',
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://search.vz.gay/search?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'WebApplication',
        '@id': `${origin}/#marketplace`,
        name: 'VZ Codeplace',
        url: `${origin}/`,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'All',
        inLanguage: ['id', 'en'],
        description: SEO_HOME_META.id.description,
        image: SEO_OG_IMAGE_URL,
        publisher: {
          '@id': 'https://vz.gay/#org',
        },
      },
      {
        '@type': 'Organization',
        '@id': 'https://vz.gay/#org',
        name: 'PT Galeri Langkah Bahagia Yuwana (galbay)',
        alternateName: 'galbay',
        url: 'https://vz.gay',
        sameAs: [
          'https://vz.gay',
          'https://codeplace.vz.gay',
          'https://app.vz.gay',
          'https://play.vz.gay',
          'https://jajanserver.com',
        ],
      },
      {
        '@type': 'ItemList',
        '@id': `${origin}/#catalog`,
        name: 'Katalog Kode Sumber & Template VZ Codeplace',
        numberOfItems: SEO_CATALOG_ITEMS.length,
        itemListElement: SEO_CATALOG_ITEMS.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${origin}/code/${item.slug}`,
          item: {
            '@type': 'SoftwareApplication',
            '@id': `${origin}/code/${item.slug}#app`,
            name: item.name,
            url: `${origin}/code/${item.slug}`,
            sameAs: item.launchUrl,
            applicationCategory: item.applicationCategory,
            operatingSystem: item.operatingSystem,
            softwareVersion: item.version,
            description: item.description.id,
            image: SEO_OG_IMAGE_URL,
            offers: {
              '@type': 'Offer',
              price: item.priceIdr,
              priceCurrency: 'IDR',
              availability:
                item.status === 'coming_soon'
                  ? 'https://schema.org/PreOrder'
                  : 'https://schema.org/InStock',
              url: `${origin}/code/${item.slug}`,
            },
          },
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${origin}/#faq`,
        inLanguage: 'id',
        mainEntity: SEO_FAQ_ENTRIES.map((faq) => ({
          '@type': 'Question',
          name: faq.question.id,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer.id,
          },
        })),
      },
    ],
  };
}

export function buildItemJsonLd(
  item: SeoCatalogItemMeta,
  origin: string = SEO_CANONICAL_ORIGIN
): Record<string, unknown> {
  const itemUrl = `${origin}/code/${item.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': `${itemUrl}#app`,
        name: item.name,
        url: itemUrl,
        sameAs: item.launchUrl,
        applicationCategory: item.applicationCategory,
        operatingSystem: item.operatingSystem,
        softwareVersion: item.version,
        description: item.description.id,
        image: SEO_OG_IMAGE_URL,
        inLanguage: ['id', 'en'],
        publisher: {
          '@type': 'Organization',
          name: 'PT Galeri Langkah Bahagia Yuwana (galbay)',
          url: 'https://vz.gay',
        },
        offers: {
          '@type': 'Offer',
          price: item.priceIdr,
          priceCurrency: 'IDR',
          availability:
            item.status === 'coming_soon'
              ? 'https://schema.org/PreOrder'
              : 'https://schema.org/InStock',
          url: itemUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'VZ Codeplace',
            item: `${origin}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: item.name,
            item: itemUrl,
          },
        ],
      },
    ],
  };
}

export function escapeJsonLdForHtml(data: Record<string, unknown>): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}
