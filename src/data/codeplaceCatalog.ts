import type { CodeplaceItem, LicenseTier } from './services';

export const CODEPLACE_DOMAIN = 'codeplace.vz.gay';
export const CODEPLACE_URL = 'https://codeplace.vz.gay/';
export const MAIN_PORTAL_URL = 'https://vz.gay';
export const APP_HUB_URL = 'https://app.vz.gay';
export const PLAY_HUB_URL = 'https://play.vz.gay';
export const SPONSOR_URL = 'https://jajanserver.com';
export const SUPPORT_PORTAL_URL = (
  import.meta.env.VITE_SUPPORT_PORTAL_URL || 'https://support.vz.gay'
).trim();
export const SUPPORT_EMAIL = (
  import.meta.env.VITE_SUPPORT_EMAIL || 'support@vz.gay'
).trim();

const STANDARD_LICENSE_TIERS: LicenseTier[] = [
  {
    id: 'personal',
    name: { id: 'Personal / Self-Hosted', en: 'Personal / Self-Hosted' },
    priceLabel: { id: 'Rp 249.000', en: '$19' },
    projectsLimit: { id: '1 domain aktif', en: '1 live domain' },
    summary: {
      id: 'Untuk proyek pribadi, portofolio, atau deployment tunggal non-klien.',
      en: 'For personal projects, internal tools, or a single non-client deployment.',
    },
  },
  {
    id: 'commercial',
    name: { id: 'Commercial Team', en: 'Commercial Team' },
    priceLabel: { id: 'Rp 649.000', en: '$45' },
    projectsLimit: { id: 'Hingga 3 domain produksi', en: 'Up to 3 production domains' },
    summary: {
      id: 'Mendukung produk komersial berbayar, tim kecil, dan kustomisasi penuh.',
      en: 'Supports paid commercial products, small teams, and full source customization.',
    },
  },
  {
    id: 'agency',
    name: { id: 'Extended / Agency', en: 'Extended / Agency' },
    priceLabel: { id: 'Rp 1.490.000', en: '$99' },
    projectsLimit: { id: 'Domain klien tak terbatas', en: 'Unlimited client domains' },
    summary: {
      id: 'Hak distribusi ke proyek klien tanpa batas serta dukungan setup awal.',
      en: 'Unlimited client deployments plus priority onboarding and architecture guidance.',
    },
  },
];

export const CODEPLACE_CATALOG: CodeplaceItem[] = [
  // Featured Live Demos
  {
    id: 'omnipostai',
    slug: 'omnipostai',
    primaryDomain: 'omnipostai.code.vz.gay',
    launchUrl: 'https://omnipostai.code.vz.gay',
    category: 'ai_automation',
    stackTags: ['react_ts', 'cloudflare_edge'],
    status: 'live',
    iconName: 'sparkles',
    version: '1.4.0',
    featuredDemo: true,
    name: { id: 'OmniPost AI', en: 'OmniPost AI' },
    shortType: {
      id: 'Demo Publikasi Konten & Penjadwalan AI Multi-Kanal',
      en: 'Multi-Channel AI Content & Publishing Demo',
    },
    description: {
      id: 'Aplikasi demo showcase resmi di bawah *.code.vz.gay untuk menyusun, mengadaptasi nada tulisan, dan menerbitkan draf konten lintas kanal sosial secara terstruktur.',
      en: 'Official showcase demo under *.code.vz.gay for drafting, tone-adapting, and scheduling multi-channel editorial and social posts in one workspace.',
    },
    architectureNotes: {
      id: 'Berjalan aktif di omnipostai.code.vz.gay dengan pipeline prompt modular, pratinjau format multi-platform, dan ekspor draf JSON/Markdown.',
      en: 'Live at omnipostai.code.vz.gay with a modular prompt pipeline, multi-platform format preview, and clean JSON/Markdown draft export.',
    },
    deploymentTargets: ['Cloudflare Pages', 'Cloudflare Workers', 'Vercel / Node 20'],
    clientDomainPatterns: ['omnipostai.code.vz.gay', '*.code.vz.gay'],
    highlights: [
      {
        label: { id: 'Adaptasi Format Kanal', en: 'Channel Format Adaptation' },
        value: {
          id: 'Menghasilkan variasi naskah panjang, utas ringkas, dan ringkasan artikel dalam satu siklus.',
          en: 'Produces long-form drafts, concise threads, and article summaries in a single pass.',
        },
      },
      {
        label: { id: 'Ekspor Terbuka', en: 'Open Export Compatibility' },
        value: {
          id: 'Mendukung ekspor draf ke Markdown (.md), CSV jadwal, dan payload webhook JSON.',
          en: 'Supports exporting drafts to Markdown (.md), schedule CSV, and webhook JSON payloads.',
        },
      },
    ],
    licenseTiers: STANDARD_LICENSE_TIERS,
    readme: {
      overview: {
        id: 'OmniPost AI dirancang sebagai proyek kode sumber ringkas untuk tim media dan kreator yang membutuhkan alur penulisan berbasis AI tanpa ketergantungan backend berat.',
        en: 'OmniPost AI is structured as a lean full-stack template for media teams and creators needing AI-assisted drafting without heavy backend lock-in.',
      },
      requirements: ['Node.js >= 20', 'Edge Hosting CLI', 'AI Provider API Key'],
      envTemplate: `GEMINI_API_KEY="your-api-key"\nPUBLIC_APP_DOMAIN="https://your-app-domain.example"\nWEBHOOK_SIGNING_SECRET="replace-with-strong-secret"`,
      quickstartCommands: `npm install\ncp .env.example .env\nnpm run dev -- --port 3000 --strictPort\nnpm run build`,
    },
  },
  {
    id: 'lensastudio',
    slug: 'lensastudio',
    primaryDomain: 'lensastudio.code.vz.gay',
    launchUrl: 'https://lensastudio.code.vz.gay',
    category: 'creative_media',
    stackTags: ['react_ts', 'nextjs_fullstack'],
    status: 'live',
    iconName: 'image',
    version: '2.1.0',
    featuredDemo: true,
    name: { id: 'LensaStudio', en: 'LensaStudio' },
    shortType: {
      id: 'Aplikasi Studio Visual & Galeri Kurasi Web',
      en: 'Visual Studio & Curated Media Web App',
    },
    description: {
      id: 'Aplikasi web showcase kreatif di bawah *.code.vz.gay yang aktif di lensastudio.code.vz.gay, menghadirkan manajemen galeri foto resolusi tinggi, metadata EXIF, dan tata letak portofolio bersih.',
      en: 'Live creative web showcase under *.code.vz.gay active at lensastudio.code.vz.gay featuring high-resolution gallery curation, EXIF metadata handling, and distraction-free portfolio layouts.',
    },
    architectureNotes: {
      id: 'Aktif di lensastudio.code.vz.gay dengan kompresi gambar WebP/AVIF adaptif dan penyajian aset edge berlatensi rendah.',
      en: 'Live at lensastudio.code.vz.gay featuring adaptive WebP/AVIF image delivery and low-latency edge asset caching.',
    },
    deploymentTargets: ['Cloudflare Pages', 'Cloudflare R2', 'Static / Edge CDN'],
    clientDomainPatterns: ['lensastudio.code.vz.gay', '*.code.vz.gay'],
    highlights: [
      {
        label: { id: 'Pipeline Media Ringan', en: 'Lean Media Pipeline' },
        value: {
          id: 'Optimasi pratinjau WebP/AVIF, rasio aspek terkunci, dan pembacaan metadata EXIF.',
          en: 'Adaptive WebP/AVIF previews, locked aspect grids, and clean EXIF metadata display.',
        },
      },
      {
        label: { id: 'Galeri Kurasi Klien', en: 'Client Proofing Galleries' },
        value: {
          id: 'Mendukung koleksi berbasis tautan aman dan pratinjau responsif desktop hingga seluler.',
          en: 'Supports clean shareable collections with responsive desktop-to-mobile proofing.',
        },
      },
    ],
    licenseTiers: STANDARD_LICENSE_TIERS,
    readme: {
      overview: {
        id: 'LensaStudio memisahkan lapisan penyajian galeri statis dari penyimpanan objek R2 sehingga koleksi ribuan foto tetap responsif.',
        en: 'LensaStudio decouples the static gallery presentation layer from R2 object storage so large photo sets stay fast.',
      },
      requirements: ['Node.js >= 20', 'S3 / R2 Object Storage Bucket (opsional)'],
      envTemplate: `VITE_SITE_DOMAIN="https://your-gallery-domain.example"\nMEDIA_PUBLIC_BASE_URL="https://cdn.example.com"`,
      quickstartCommands: `npm install\ncp .env.example .env\nnpm run dev -- --port 3000 --strictPort\nnpm run build`,
    },
  },
  {
    id: 'jajanan-selfhosted',
    slug: 'jajanan-selfhosted',
    primaryDomain: 'demo.jajanan.online',
    launchUrl: 'https://demo.jajanan.online',
    category: 'commerce_marketplace',
    stackTags: ['php_laravel', 'cloudflare_edge'],
    status: 'live',
    iconName: 'store',
    version: '3.2.4',
    featuredDemo: true,
    sponsor: 'jajanserver.com',
    name: {
      id: 'Jajanan Online (Edisi Self-Hosted)',
      en: 'Jajanan Online (Self-Hosted Code)',
    },
    shortType: {
      id: 'Kode Sumber Marketplace & Portal Reseller Mandiri',
      en: 'Self-Hosted Marketplace & Reseller Portal Script',
    },
    description: {
      id: 'Kode sumber portal toko digital dan reseller siap pasang di server sendiri. Domain demo.jajanan.online adalah domain tunggal khusus untuk edisi self-hosted, terpisah dari edisi SaaS (*.jajanan.online).',
      en: 'Turnkey self-hosted digital storefront and reseller portal source code. demo.jajanan.online is the single demo domain for the self-hosted edition, distinct from the *.jajanan.online SaaS edition.',
    },
    architectureNotes: {
      id: 'Berjalan aktif di demo.jajanan.online dengan katalog produk digital, manajemen saldo reseller, webhook pembayaran otomatis, dan panel admin terpadu.',
      en: 'Live at demo.jajanan.online with digital product catalog, reseller balance ledger, automated payment webhooks, and unified admin controls.',
    },
    deploymentTargets: ['VPS / Linux + PHP 8.3', 'Docker Compose', 'Shared Cloud + MySQL'],
    clientDomainPatterns: ['demo.jajanan.online (Self-Hosted Demo)', '*.jajanan.online (SaaS Edition)'],
    highlights: [
      {
        label: { id: 'Pemisahan Edisi Jelas', en: 'Clear Edition Separation' },
        value: {
          id: 'demo.jajanan.online khusus edisi kode mandiri (self-hosted), sedangkan *.jajanan.online dipakai untuk layanan SaaS terkelola.',
          en: 'demo.jajanan.online showcases the self-hosted codebase, while *.jajanan.online serves the managed SaaS network.',
        },
      },
      {
        label: { id: 'Integrasi Pembayaran & Ledger', en: 'Payment & Ledger Engine' },
        value: {
          id: 'Riwayat transaksi atomik, struktur harga bertingkat untuk reseller, dan ekspor laporan CSV/XLSX.',
          en: 'Atomic transaction ledger, tiered reseller pricing rules, and CSV/XLSX report exports.',
        },
      },
    ],
    licenseTiers: [
      {
        id: 'personal',
        name: { id: 'Single Store License', en: 'Single Store License' },
        priceLabel: { id: 'Rp 399.000', en: '$29' },
        projectsLimit: { id: '1 toko self-hosted', en: '1 self-hosted storefront' },
        summary: {
          id: 'Kode sumber lengkap untuk satu domain toko atau portal reseller Anda.',
          en: 'Full source package for a single storefront or reseller domain.',
        },
      },
      {
        id: 'commercial',
        name: { id: 'Multi-Brand License', en: 'Multi-Brand License' },
        priceLabel: { id: 'Rp 899.000', en: '$65' },
        projectsLimit: { id: 'Hingga 3 toko aktif', en: 'Up to 3 active storefronts' },
        summary: {
          id: 'Cocok untuk operator dengan beberapa lini produk atau subdomain toko.',
          en: 'Built for operators managing multiple storefront brands or niches.',
        },
      },
      {
        id: 'agency',
        name: { id: 'Agency Unlimited', en: 'Agency Unlimited' },
        priceLabel: { id: 'Rp 1.990.000', en: '$139' },
        projectsLimit: { id: 'Instalasi klien tak terbatas', en: 'Unlimited client installs' },
        summary: {
          id: 'Termasuk panduan instalasi VPS bersama infrastruktur jajanserver.com.',
          en: 'Unlimited client deployments with VPS provisioning guide via jajanserver.com.',
        },
      },
    ],
    readme: {
      overview: {
        id: 'Paket self-hosted Jajanan Online dibangun agar mudah dijalankan pada VPS standar maupun kontainer dengan dukungan pembaruan skema yang rapi.',
        en: 'The Jajanan Online self-hosted package is engineered for clean deployment on standard VPS instances or containers with structured database migrations.',
      },
      requirements: ['PHP >= 8.2 & Composer', 'MySQL 8 / MariaDB 10.6', 'Redis (Queue & Cache)'],
      envTemplate: `APP_NAME="Jajanan Store"\nAPP_URL="https://demo.jajanan.online"\nDB_CONNECTION=mysql\nPAYMENT_WEBHOOK_SECRET="replace-with-secret"`,
      quickstartCommands: `composer install --no-dev --optimize-autoloader\nphp artisan migrate --seed\nnpm run build`,
    },
  },
  {
    id: 'wiyataxlms',
    slug: 'wiyataxlms',
    primaryDomain: 'wiyataxlms.orgz.top',
    launchUrl: 'https://wiyataxlms.orgz.top',
    altDomains: ['wiyataxlms.code.vz.gay'],
    category: 'saas_starters',
    stackTags: ['react_ts', 'cloudflare_edge'],
    status: 'live',
    iconName: 'graduation-cap',
    version: '1.3.0',
    featuredDemo: true,
    name: { id: 'WiyataxLMS', en: 'WiyataxLMS' },
    shortType: {
      id: 'Sistem Manajemen Pembelajaran (LMS) Web Modern',
      en: 'Modern Web Learning Management System (LMS)',
    },
    description: {
      id: 'Aplikasi Learning Management System (LMS) aktif di wiyataxlms.orgz.top (dengan alias pengalihan wiyataxlms.code.vz.gay) untuk pengelolaan kelas, modul materi terstruktur, evaluasi kuis, dan pelacakan progres belajar.',
      en: 'Live Learning Management System (LMS) at wiyataxlms.orgz.top (with wiyataxlms.code.vz.gay redirect alias) for class management, structured course modules, quiz assessments, and learner progress tracking.',
    },
    architectureNotes: {
      id: 'Berjalan aktif di wiyataxlms.orgz.top sementara wiyataxlms.code.vz.gay dialihkan (301 redirect) ke domain utama tersebut. Mendukung pemisahan peran pengajar/peserta dan ekspor rekap nilai CSV/XLSX.',
      en: 'Live at wiyataxlms.orgz.top with wiyataxlms.code.vz.gay configured as a 301 redirect alias. Supports instructor/student role separation and CSV/XLSX gradebook exports.',
    },
    deploymentTargets: ['Cloudflare Workers / Pages', 'Static + Edge API', 'Custom Domain (*.orgz.top)'],
    clientDomainPatterns: ['wiyataxlms.orgz.top', 'wiyataxlms.code.vz.gay'],
    highlights: [
      {
        label: { id: 'Manajemen Kelas & Modul', en: 'Course & Module Management' },
        value: {
          id: 'Pengelolaan silabus bertingkat, distribusi materi belajar, penjadwalan tugas, serta pemantauan kemajuan peserta.',
          en: 'Structured syllabus organization, learning material delivery, assignment workflows, and learner completion tracking.',
        },
      },
      {
        label: { id: 'Routing Domain & Alias', en: 'Domain & Redirect Aliasing' },
        value: {
          id: 'wiyataxlms.code.vz.gay mengarahkan pengunjung langsung ke portal aktif wiyataxlms.orgz.top dengan URL kanonikal tunggal.',
          en: 'wiyataxlms.code.vz.gay routes seamlessly to the active wiyataxlms.orgz.top portal with a single canonical origin.',
        },
      },
    ],
    licenseTiers: STANDARD_LICENSE_TIERS,
    readme: {
      overview: {
        id: 'WiyataxLMS dirancang ringan dan responsif untuk lembaga pelatihan, sekolah, maupun akademi daring yang membutuhkan portal pembelajaran mandiri tanpa beban infrastruktur kompleks.',
        en: 'WiyataxLMS is built lightweight and responsive for training centers, schools, and online academies needing a self-hosted learning portal without heavy infrastructure.',
      },
      requirements: ['Node.js >= 20', 'Edge / Static Hosting', 'SSO / Auth Provider (opsional)'],
      envTemplate: `VITE_APP_TITLE="WiyataxLMS"\nVITE_CANONICAL_ORIGIN="https://wiyataxlms.orgz.top"\nVITE_AUTH0_DOMAIN="accounts.vz.gay"`,
      quickstartCommands: `npm install\ncp .env.example .env\nnpm run dev -- --port 3000 --strictPort\nnpm run build`,
    },
  },

  // Curated Upcoming Code Templates & Scripts (*.code.vz.gay)
  {
    id: 'edge-saas-starter',
    slug: 'edge-saas-starter',
    primaryDomain: 'saas-kit.code.vz.gay',
    launchUrl: 'https://codeplace.vz.gay/#catalog',
    category: 'saas_starters',
    stackTags: ['react_ts', 'cloudflare_edge'],
    status: 'development',
    iconName: 'layers',
    version: '0.9.2',
    sponsor: 'jajanserver.com',
    name: { id: 'VZ Edge SaaS Starter', en: 'VZ Edge SaaS Starter' },
    shortType: {
      id: 'Boilerplate SaaS Edge (Auth0 SSO + D1 + KV)',
      en: 'Edge SaaS Boilerplate (Auth0 SSO + D1 + KV)',
    },
    description: {
      id: 'Kerangka aplikasi SaaS multi-tenant siap produksi di atas Cloudflare Workers/Pages dengan integrasi Auth0 SSO (accounts.vz.gay), database D1, tema Terang/Gelap, dan lokalisasi ID/EN.',
      en: 'Production-oriented multi-tenant SaaS starter built on Cloudflare Workers/Pages with Auth0 SSO (accounts.vz.gay), D1 database bindings, Light/Dark theming, and ID/EN i18n.',
    },
    architectureNotes: {
      id: 'Sedang disempurnakan di *.code.vz.gay dengan pemisahan rute API edge, guard origin proxy, dan skrip migrasi D1 idempoten.',
      en: 'Under active development under *.code.vz.gay featuring isolated edge API routes, proxy origin guards, and idempotent D1 migrations.',
    },
    deploymentTargets: ['Cloudflare Workers', 'Cloudflare Pages', 'Cloudflare D1 + KV'],
    clientDomainPatterns: ['saas-kit.code.vz.gay', '*.code.vz.gay'],
    highlights: [
      {
        label: { id: 'Autentikasi Terisolasi', en: 'Isolated SSO Session' },
        value: {
          id: 'Konfigurasi Auth0 PKCE siap pakai untuk domain kustom dan portal akun myaccount.vz.gay.',
          en: 'Pre-wired Auth0 PKCE flow tailored for custom subdomains and myaccount.vz.gay.',
        },
      },
      {
        label: { id: 'SEO & Host Routing', en: 'Host-Aware SEO & Routing' },
        value: {
          id: 'Injeksi metadata per-domain, robots.txt dinamis, dan sitemap.xml otomatis di edge.',
          en: 'Per-host HTML metadata injection, dynamic robots.txt, and edge-generated sitemap.xml.',
        },
      },
    ],
    licenseTiers: STANDARD_LICENSE_TIERS,
    readme: {
      overview: {
        id: 'Template dasar untuk meluncurkan proyek SaaS multi-tenant lengkap dengan autentikasi SSO, manajemen tema Terang/Gelap, serta struktur lokalisasi ID/EN.',
        en: 'Core starter for launching multi-tenant SaaS products complete with SSO authentication, Light/Dark theming, and ID/EN localization out of the box.',
      },
      requirements: ['Node.js >= 20', 'Wrangler CLI >= 3.80', 'Auth0 SPA Client ID'],
      envTemplate: `VITE_AUTH0_DOMAIN="accounts.vz.gay"\nVITE_AUTH0_CLIENT_ID="your-spa-client-id"\nVITE_ACCOUNT_PORTAL_URL="https://myaccount.vz.gay"`,
      quickstartCommands: `npm install\ncp .env.example .env\nnpx wrangler d1 execute your-app-db --local --file=./schema.sql\nnpm run dev -- --port 3000 --strictPort`,
    },
  },
  {
    id: 'goblog-editorial-kit',
    slug: 'goblog-editorial-kit',
    primaryDomain: 'blog-kit.code.vz.gay',
    launchUrl: 'https://codeplace.vz.gay/#catalog',
    category: 'saas_starters',
    stackTags: ['nextjs_fullstack', 'cloudflare_edge'],
    status: 'development',
    iconName: 'newspaper',
    version: '0.8.5',
    name: { id: 'Go-Blog Editorial Kit', en: 'Go-Blog Editorial Kit' },
    shortType: {
      id: 'Template Publikasi & Blog Multi-Domain',
      en: 'Multi-Domain Publishing & Blog Template',
    },
    description: {
      id: 'Template sistem publikasi artikel, RSS/Atom, dan halaman dokumentasi ringan yang dirancang untuk pemetaan domain kustom seperti *.kaca.blog maupun *.code.vz.gay.',
      en: 'Lightweight editorial publishing, RSS/Atom feed, and documentation starter engineered for custom domain mapping such as *.kaca.blog and *.code.vz.gay.',
    },
    architectureNotes: {
      id: 'Mendukung penyimpanan artikel Markdown/MDX, optimasi baca tipografi editorial, serta ekspor arsip artikel ke format PDF dan Markdown bundel.',
      en: 'Supports Markdown/MDX article storage, editorial typography, and clean article bundle export to PDF and Markdown.',
    },
    deploymentTargets: ['Cloudflare Pages', 'Vercel', 'Node.js Edge'],
    clientDomainPatterns: ['blog-kit.code.vz.gay', '*.kaca.blog', '*.code.vz.gay'],
    highlights: [
      {
        label: { id: 'Pemetaan Domain Kustom', en: 'Custom Domain Routing' },
        value: {
          id: 'Resolusi tenant berdasarkan Host header dengan dukungan canonical URL dan 301 redirect.',
          en: 'Host-header tenant resolution with canonical URLs and edge 301 redirect rules.',
        },
      },
      {
        label: { id: 'Portabilitas Naskah', en: 'Content Portability' },
        value: {
          id: 'Impor/ekspor frontmatter Markdown standar tanpa penguncian format tertutup.',
          en: 'Standard Markdown frontmatter import/export with zero proprietary lock-in.',
        },
      },
    ],
    licenseTiers: STANDARD_LICENSE_TIERS,
    readme: {
      overview: {
        id: 'Go-Blog Editorial Kit mempermudah peluncuran publikasi independen atau blog multi-penulis dengan latensi TTFB rendah.',
        en: 'Go-Blog Editorial Kit makes launching independent publications or multi-author blogs fast with sub-50ms edge TTFB.',
      },
      requirements: ['Node.js >= 20', 'Cloudflare KV Namespace (redirect & host map)'],
      envTemplate: `PRIMARY_BLOG_HOST="kaca.blog"\nCANONICAL_ORIGIN="https://blog-kit.code.vz.gay"`,
      quickstartCommands: `npm install\nnpm run build\nnpx wrangler pages deploy dist`,
    },
  },
  {
    id: 'linkhub-bio-script',
    slug: 'linkhub-bio-script',
    primaryDomain: 'links-kit.code.vz.gay',
    launchUrl: 'https://codeplace.vz.gay/#catalog',
    category: 'developer_utilities',
    stackTags: ['react_ts', 'cloudflare_edge'],
    status: 'development',
    iconName: 'link-2',
    version: '0.9.0',
    name: { id: 'VZ LinkHub Bio Script', en: 'VZ LinkHub Bio Script' },
    shortType: {
      id: 'Skrip Tautan Pendek & Halaman Bio Edge',
      en: 'Edge Shortlink & Link-in-Bio Script',
    },
    description: {
      id: 'Skrip tautan pendek berlatensi rendah dan halaman profil link-in-bio yang memanfaatkan Cloudflare KV untuk redirect 301/302 instan di bawah domain kustom (*.orgz.top, *.kopi.pw).',
      en: 'Low-latency URL shortener and link-in-bio profile engine powered by Cloudflare KV for instant 301/302 redirects on custom domains (*.orgz.top, *.kopi.pw).',
    },
    architectureNotes: {
      id: 'Sedang dikembangkan dengan penghitung klik tanpa cookie pelacak invasif, generator QR vektor SVG/PNG bawaan, dan ekspor CSV.',
      en: 'In development with privacy-friendly click counters, built-in SVG/PNG QR output, and CSV analytics export.',
    },
    deploymentTargets: ['Cloudflare Workers + KV', 'Cloudflare D1'],
    clientDomainPatterns: ['links-kit.code.vz.gay', '*.orgz.top', '*.kopi.pw'],
    highlights: [
      {
        label: { id: 'Redirect Edge <10ms', en: 'Sub-10ms Edge Redirects' },
        value: {
          id: 'Lookup slug langsung di Cloudflare KV dengan fallback analitik non-blocking via waitUntil.',
          en: 'Direct slug lookup in Cloudflare KV with non-blocking hit logging via waitUntil.',
        },
      },
      {
        label: { id: 'Ekspor QR & Data', en: 'QR & Data Export' },
        value: {
          id: 'Menghasilkan QR siap cetak (SVG/PNG) dan mengunduh ringkasan tautan ke CSV.',
          en: 'Generates print-ready QR codes (SVG/PNG) and downloads link summaries as CSV.',
        },
      },
    ],
    licenseTiers: STANDARD_LICENSE_TIERS,
    readme: {
      overview: {
        id: 'Cocok bagi kreator dan tim produk yang menginginkan pemendek tautan bermerek sendiri tanpa biaya langganan bulanan tinggi.',
        en: 'Built for creators and product teams who want branded shortlinks and bio pages without recurring SaaS overhead.',
      },
      requirements: ['Cloudflare Workers', 'KV Namespace (LINKS_KV)'],
      envTemplate: `SHORTLINK_BASE="https://links-kit.code.vz.gay"\nALLOW_CUSTOM_SLUGS="true"`,
      quickstartCommands: `npm install\nwrangler kv namespace create LINKS_KV\nnpm run deploy`,
    },
  },
  {
    id: 'nurdb-vault-starter',
    slug: 'nurdb-vault-starter',
    primaryDomain: 'nurdb-kit.code.vz.gay',
    launchUrl: 'https://codeplace.vz.gay/#catalog',
    category: 'developer_utilities',
    stackTags: ['react_ts', 'cloudflare_edge'],
    status: 'coming_soon',
    iconName: 'database',
    version: '0.2.0',
    name: { id: 'NurDB Portable Vault Starter', en: 'NurDB Portable Vault Starter' },
    shortType: {
      id: 'Cetak Biru Skema & Sinkronisasi Lokal .nur',
      en: 'Portable .nur Vault & Local-First Schema Kit',
    },
    description: {
      id: 'Kit awal untuk membangun aplikasi web lokal-pertama dengan model relasional + dokumen portabel yang dipersiapkan bagi integrasi mesin NurDB (Native Universal Rapid Databases — Segera Hadir).',
      en: 'Starter blueprint for building local-first web apps with portable relational + document vaults, aligned for upcoming NurDB (Native Universal Rapid Databases — Coming Soon) integration.',
    },
    architectureNotes: {
      id: 'Berstatus Segera Hadir (Coming Soon) mengikuti jadwal rilis inti nurdb.vz.gay. Dokumentasi pratinjau mencakup struktur skema Grids, Synapse, dan Lenses.',
      en: 'Marked Coming Soon alongside the core nurdb.vz.gay release roadmap. Preview docs cover Grids, Synapse, and Lenses schema structures.',
    },
    deploymentTargets: ['Browser IndexedDB / OPFS', 'Cloudflare Workers', 'NurDB (Coming Soon)'],
    clientDomainPatterns: ['nurdb-kit.code.vz.gay', '*.code.vz.gay'],
    highlights: [
      {
        label: { id: 'Status Ekosistem NurDB', en: 'NurDB Ecosystem Status' },
        value: {
          id: 'Integrasi terencana dengan NurDB (Segera Hadir / Belum Tersedia saat ini).',
          en: 'Planned integration with NurDB (Coming Soon / Not yet available).',
        },
      },
      {
        label: { id: 'Ekspor Lintas Format', en: 'Cross-Format Export' },
        value: {
          id: 'Rancangan ekspor tabel ke CSV, XLS/XLSX, dan berkas brankas portabel .nur.',
          en: 'Designed for table export to CSV, XLS/XLSX, and portable .nur vault snapshots.',
        },
      },
    ],
    licenseTiers: STANDARD_LICENSE_TIERS,
    readme: {
      overview: {
        id: 'Cetak biru skema untuk pengembang yang ingin menyiapkan struktur data portabel sebelum rilis penuh NurDB.',
        en: 'Schema blueprint for developers preparing portable local-first data structures ahead of the full NurDB release.',
      },
      requirements: ['TypeScript >= 5.5', 'NurDB SDK (Coming Soon)'],
      envTemplate: `NURDB_VAULT_MODE="local-first"\nNURDB_ENDPOINT="https://nurdb.vz.gay/v1/[vault-id]"`,
      quickstartCommands: `# Coming Soon — verifikasi tipe skema lokal\nnpm install\nnpm run lint`,
    },
  },
  {
    id: 'r2-encrypted-vault',
    slug: 'r2-encrypted-vault',
    primaryDomain: 'vault-kit.code.vz.gay',
    launchUrl: 'https://codeplace.vz.gay/#catalog',
    category: 'developer_utilities',
    stackTags: ['cloudflare_edge', 'php_laravel'],
    status: 'coming_soon',
    iconName: 'shield-alert',
    version: '0.3.0',
    name: { id: 'R2 Encrypted Media Vault', en: 'R2 Encrypted Media Vault' },
    shortType: {
      id: 'Skrip Penyimpanan Berkas Terenkripsi .enc',
      en: 'Encrypted .enc File & R2 Relay Script',
    },
    description: {
      id: 'Paket kode penyimpanan berkas pribadi dengan enkripsi sisi klien WebCrypto AES-GCM (.enc) sebelum diunggah ke Cloudflare R2 atau penyimpanan objek S3-kompatibel.',
      en: 'Self-hosted encrypted file vault script applying client-side WebCrypto AES-GCM (.enc) envelopes prior to uploading into Cloudflare R2 or S3-compatible object storage.',
    },
    architectureNotes: {
      id: 'Berstatus Segera Hadir (Coming Soon). Dirancang selaras dengan standar berkas .enc dari MyVault (myvault.app.vz.gay) untuk portabilitas dekripsi offline.',
      en: 'Coming Soon. Designed for envelope compatibility with MyVault (myvault.app.vz.gay) .enc files for offline decryption portability.',
    },
    deploymentTargets: ['Cloudflare Workers + R2', 'PHP / S3 Presigned Gateway'],
    clientDomainPatterns: ['vault-kit.code.vz.gay', '*.code.vz.gay'],
    highlights: [
      {
        label: { id: 'Zero-Knowledge Upload', en: 'Zero-Knowledge Upload' },
        value: {
          id: 'Kunci enkripsi tidak pernah meninggalkan browser; server hanya menyimpan payload .enc tersegel.',
          en: 'Encryption keys never leave the browser; the server stores only sealed .enc payloads.',
        },
      },
      {
        label: { id: 'Presigned Streaming', en: 'Presigned Streaming' },
        value: {
          id: 'Tautan unduh berbatas waktu (TTL) melalui Cloudflare Workers atau gateway PHP.',
          en: 'Time-limited presigned download URLs served via Cloudflare Workers or PHP.',
        },
      },
    ],
    licenseTiers: STANDARD_LICENSE_TIERS,
    readme: {
      overview: {
        id: 'Skrip utilitas keamanan untuk tim kecil yang perlu berbagi dokumen sensitif tanpa menyimpan berkas mentah di server.',
        en: 'Security utility script for small teams sharing sensitive documents without storing plaintext files on the server.',
      },
      requirements: ['Object Storage (S3 / R2)', 'WebCrypto API Browser Support'],
      envTemplate: `VAULT_BUCKET_NAME="your-encrypted-vault"\nMAX_UPLOAD_MB="50"\nDEFAULT_TTL_SECONDS="3600"`,
      quickstartCommands: `# Coming Soon — konfigurasi bucket penyimpanan & dev lokal\nnpm install\nnpm run dev -- --port 3000 --strictPort`,
    },
  },
];
