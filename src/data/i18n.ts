import type { CodeplaceCategory, CodeplaceStack, ServiceStatus } from './services';

export type Language = 'id' | 'en';

export const UI_COPY = {
  id: {
    nav: {
      catalog: 'Katalog',
      liveDemos: 'Live Demo',
      guide: 'Panduan',
      submitCode: 'Ajukan Kode',
      mainPortal: 'Portal vz.gay',
      profileLink: 'Profil',
      profileMenu: 'Sesi Akun VZ',
      signIn: 'Masuk Akun VZ',
      loadingAuth: 'Memuat...',
    },
    controls: {
      themeSystem: 'Sistem',
      themeLight: 'Terang',
      themeDark: 'Gelap',
      langId: 'ID',
      langEn: 'EN',
    },
    hero: {
      kicker: 'codeplace.vz.gay · Marketplace Kode & Template vz.gay',
      title: 'VZ Codeplace — Kode Sumber, Skrip & Demo *.code.vz.gay',
      subtitle:
        'Temukan kode sumber siap pakai, boilerplate aplikasi edge, dan demo aplikasi langsung di bawah *.code.vz.gay. Dilengkapi pratinjau README, lisensi transparan, serta formulir pengajuan pengembang.',
      searchPlaceholder:
        'Cari kode sumber, stack, atau demo (misal: omnipostai, wiyataxlms, lensastudio, jajanan)...',
      searchSubmit: 'Cari',
      searchClear: 'Reset',
      searchHint: 'Tekan / untuk fokus · Cmd/Ctrl+K peluncur cepat · Enter cari di search.vz.gay',
      quickLaunchLabel: 'Demo aktif:',
      cmdKLabel: 'Peluncur Cepat',
      ecosystemPrefix: 'Ekosistem:',
    },
    featuredDemos: {
      title: 'Demo Aplikasi Aktif',
      subtitle:
        'Uji langsung aplikasi dan kode sumber yang sudah online di subdomain *.code.vz.gay maupun domain khusus.',
      previewBtn: 'Pratinjau Demo',
      openDirectBtn: 'Buka Tautan',
      specsBtn: 'README & Lisensi',
    },
    shelf: {
      savedTitle: 'Tersimpan',
      savedEmpty:
        'Klik ikon bintang pada katalog mana pun untuk menyimpan skrip atau template favorit Anda.',
      recentTitle: 'Baru Dilihat',
      clearRecent: 'Bersihkan',
      bookmarkAction: 'Simpan item',
      unbookmarkAction: 'Hapus dari tersimpan',
    },
    catalog: {
      title: 'Katalog Kode Sumber & Template',
      subtitle:
        'Filter berdasarkan kategori produk, tech stack, dan status demo. Klik kartu untuk membaca README dan rincian lisensi.',
      categoryLabel: 'Kategori',
      stackLabel: 'Stack:',
      statusLabel: 'Status:',
      categories: {
        all: 'Semua',
        ai_automation: 'AI & Otomasi',
        commerce_marketplace: 'Toko & Marketplace',
        saas_starters: 'SaaS & Starter Kit',
        creative_media: 'Kreatif & Media',
        developer_utilities: 'Utilitas Developer',
      } as Record<'all' | CodeplaceCategory, string>,
      stacks: {
        all: 'Semua Stack',
        react_ts: 'React / TypeScript',
        cloudflare_edge: 'Edge Serverless',
        nextjs_fullstack: 'Next.js / Full-Stack',
        php_laravel: 'PHP / Laravel',
      } as Record<'all' | CodeplaceStack, string>,
      statuses: {
        all: 'Semua',
        live: 'Live Demo',
        development: 'Under Development',
        coming_soon: 'Segera Hadir',
      } as Record<'all' | ServiceStatus, string>,
      cardLaunchDemo: 'Pratinjau Demo',
      cardOpenSite: 'Buka Situs',
      cardViewDetails: 'Specs & README',
      cardRequestQuote: 'Minati / Ajukan',
      resetFilters: 'Reset Filter',
      emptyTitle: 'Tidak ada kode atau template yang cocok',
      emptyDesc: 'Coba ubah filter kategori, tech stack, status, atau kata kunci pencarian Anda.',
      searchWebFallback: 'Cari di search.vz.gay',
    },
    gateways: {
      submitTitle: 'Kirim Skrip atau Pesan Kode Kustom',
      submitDesc:
        'Punya template *.code.vz.gay untuk dipublikasikan, atau butuh penyesuaian arsitektur dan instalasi server mandiri?',
      submitCta: 'Buka Formulir Pengembang',
      ecosystemTitle: 'Portal Ekosistem vz.gay',
      ecosystemDesc:
        'Jelajahi direktori utama vz.gay atau buka aplikasi utilitas dan game interaktif lainnya.',
    },
    detailModal: {
      close: 'Tutup',
      tabs: {
        overview: 'Ringkasan & Specs',
        readme: 'Pratinjau README',
        license: 'Lisensi & Akses',
      },
      primaryDomainLabel: 'Domain Demo / Katalog',
      altDomainsLabel: 'Domain Terkait / Alternatif',
      versionLabel: 'Versi',
      deploymentLabel: 'Target Deployment',
      architectureLabel: 'Catatan Arsitektur',
      highlightsLabel: 'Kapabilitas Utama',
      patternsLabel: 'Pola Domain',
      sponsorLabel: 'Sponsor Infrastruktur',
      copy: 'Salin',
      copied: 'Tersalin',
      copyLink: 'Salin Tautan Item',
      linkCopied: 'Tautan Tersalin',
      devNotice:
        'Template atau skrip ini sedang dalam tahap pengembangan (Under Development). Spesifikasi arsitektur, README awal, dan rencana lisensi sudah dapat ditinjau.',
      comingSoonNotice:
        'Item ini berstatus Segera Hadir (Coming Soon) dan saat ini belum tersedia. Rincian di bawah merupakan rancangan arsitektur dan struktur paket yang direncanakan.',
      readmeOverviewTitle: 'Ringkasan Teknis',
      readmeRequirementsTitle: 'Prasyarat Sistem',
      readmeEnvTitle: 'Contoh Variabel Lingkungan (.env)',
      readmeQuickstartTitle: 'Perintah Quickstart',
      licenseIntro:
        'Pilih cakupan penggunaan sesuai skala proyek Anda. Hubungi tim melalui formulir permintaan jika membutuhkan kustomisasi atau instalasi server.',
      requestLicenseBtn: 'Ajukan Lisensi / Kustomisasi',
      previewDemoBtn: 'Pratinjau Demo Interaktif',
      openExternalBtn: 'Buka di Tab Baru',
    },
    demoLauncher: {
      title: 'Peluncur Demo Langsung',
      viewportDesktop: 'Desktop',
      viewportTablet: 'Tablet',
      viewportMobile: 'Seluler',
      openNewTab: 'Buka di Tab Baru',
      close: 'Tutup',
      loadingText: 'Memuat pratinjau demo...',
      frameNotice:
        'Jika situs demo membatasi tampilan embedded frame (X-Frame-Options / CSP), gunakan tombol "Buka di Tab Baru" di kanan atas untuk mengakses demo secara penuh.',
    },
    submissionDrawer: {
      title: 'Pengajuan Kode & Permintaan Kustom',
      subtitle:
        'Publikasikan skrip ke VZ Codeplace atau ajukan kebutuhan kode kustom untuk bisnis Anda.',
      close: 'Tutup',
      modeSubmit: 'Ajukan Listing Kode',
      modeRequest: 'Pesan Kode / Setup',
      fieldProjectTitle: 'Nama Skrip / Proyek',
      fieldProjectPlaceholder: 'Misal: SaaS Invoice Starter Kit',
      fieldEmail: 'Email Pengembang / Kontak',
      fieldEmailPlaceholder: 'nama@domain.com',
      fieldStack: 'Tech Stack Utama',
      fieldUrl: 'Tautan Demo atau Repositori (https://)',
      fieldUrlPlaceholder: 'https://demo.code.vz.gay',
      fieldLicense: 'Model Lisensi / Kebutuhan',
      fieldNotes: 'Deskripsi Teknis / Catatan Kebutuhan',
      fieldNotesPlaceholder:
        'Jelaskan fitur utama, target deployment, atau detail kustomisasi yang diinginkan...',
      submitButton: 'Kirim Pengajuan',
      submitting: 'Mengirim...',
      validationError: 'Harap lengkapi nama proyek, email valid, dan deskripsi minimal 10 karakter.',
      urlValidationError: 'Tautan demo/repositori harus diawali https:// yang valid.',
      successBannerTitle: 'Pengajuan berhasil dikirim',
      successBannerMessage:
        'Terima kasih. Tim VZ Codeplace telah menerima detail pengajuan Anda dan akan menindaklanjuti melalui email kontak.',
      directFallbackTitle: 'Atau hubungi langsung melalui kanal berikut:',
      openSupportBtn: 'Buka support.vz.gay',
      openMailtoBtn: 'Kirim via Email',
    },
    developerGuide: {
      title: 'Panduan Developer Umum',
      subtitle:
        'Dokumentasi lengkap untuk menginstal template, mengintegrasikan OIDC PKCE Akun VZ (accounts.vz.gay), memilih cakupan lisensi, dan mengajukan karya ke VZ Codeplace.',
      copy: 'Salin',
      copied: 'Tersalin',
      tabs: {
        quickstart: 'Quickstart Template',
        sso: 'Integrasi Akun VZ (OIDC)',
        licensing: 'Lisensi & Hak Pakai',
        submission: 'Syarat Pengajuan',
      },
      quickstart: {
        intro:
          'Setiap template di VZ Codeplace dirancang modular agar siap dijalankan secara lokal maupun di-deploy ke layanan hosting modern.',
        steps: [
          {
            title: '01. Siapkan Runtime & Dependensi',
            desc: 'Gunakan Node.js 20+ (atau PHP 8.2+ untuk paket Laravel) dan pasang paket dengan npm install.',
          },
          {
            title: '02. Salin & Isi Variabel Lingkungan',
            desc: 'Salin berkas .env.example menjadi .env. Pastikan hanya variabel publik yang memakai awalan VITE_ dan jangan pernah menyimpan API secret di kode frontend.',
          },
          {
            title: '03. Jalankan Dev & Build Produksi',
            desc: 'Kunci port pengembangan (--port 3000 --strictPort) agar URL callback autentikasi konsisten, lalu uji build produksi sebelum publikasi.',
          },
        ],
        snippetTitle: 'Perintah Standar Setup Proyek React / Vite',
      },
      sso: {
        intro:
          'Template yang terhubung ke ekosistem vz.gay menggunakan standar OIDC Authorization Code dengan PKCE (S256) langsung menuju https://accounts.vz.gay.',
        bullets: [
          'Ambil metadata OIDC dari https://accounts.vz.gay/.well-known/openid-configuration untuk memperoleh endpoint otorisasi, token, dan userinfo.',
          'Hasilkan code_verifier acak dan code_challenge berbasis SHA-256 (code_challenge_method=S256) dengan validasi state serta nonce.',
          'Simpan access token hanya di memori aplikasi React (jangan simpan token sensitif di localStorage) dan verifikasi token di backend menggunakan JWKS.',
          'Validasi jalur returnTo agar hanya menerima path internal (diawali /) guna mencegah open redirect.',
        ],
        snippetTitle: 'Contoh Alur OIDC PKCE (S256) ke Akun VZ',
        testSsoBtn: 'Buka Akun VZ',
      },
      licensing: {
        intro:
          'Pilih tingkat lisensi sesuai jumlah domain dan model distribusi proyek Anda. Pembaruan lisensi atau setup khusus dapat diajukan kapan saja.',
        tiers: [
          {
            name: 'Personal / Self-Hosted',
            price: 'Mulai Rp 249.000',
            limit: '1 domain aktif',
            desc: 'Untuk situs pribadi, proyek internal non-klien, atau uji coba portofolio mandiri.',
          },
          {
            name: 'Commercial Team',
            price: 'Mulai Rp 649.000',
            limit: 'Hingga 3 domain produksi',
            desc: 'Cocok untuk produk SaaS berbayar, tim kecil, dan kustomisasi antarmuka penuh.',
          },
          {
            name: 'Extended / Agency',
            price: 'Mulai Rp 1.490.000',
            limit: 'Domain klien tak terbatas',
            desc: 'Mencakup hak instalasi untuk proyek klien tanpa batas serta panduan arsitektur awal.',
          },
        ],
      },
      submission: {
        intro:
          'Pengembang dapat mengajukan skrip, boilerplate, maupun showcase aktif untuk ditinjau masuk ke direktori codeplace.vz.gay.',
        checklist: [
          'Tautan pratinjau aktif wajib menggunakan HTTPS yang valid dan bisa diakses publik.',
          'Sertakan README yang menjelaskan prasyarat sistem, contoh .env.example tanpa kredensial asli, serta perintah build.',
          'Pastikan tidak ada kunci API privat, data akun tiruan, atau kredensial hardcoded di dalam kode sumber.',
          'Nyatakan cakupan lisensi serta dukungan stack (React, Next.js, Edge Serverless, atau PHP/Laravel) secara transparan.',
        ],
        ctaBtn: 'Ajukan Skrip Sekarang',
      },
      faq: {
        title: 'Pertanyaan Umum (FAQ)',
        subtitle:
          'Penjelasan ringkas mengenai konvensi subdomain *.code.vz.gay vs layanan inti, lisensi, Akun VZ, dan alur pengajuan.',
      },
    },
    ssoModal: {
      title: 'Akun VZ & Profil',
      subtitle: 'Masuk atau kelola Akun VZ Anda untuk portal codeplace.vz.gay.',
      activePortalLabel: 'Portal Aktif',
      ssoDomainLabel: 'Penyedia Identitas (OIDC)',
      dashboardLabel: 'Portal Akun Pengguna',
      loginButton: 'Masuk dengan Akun VZ',
      signupButton: 'Daftar Akun Baru',
      openDashboard: 'Buka myaccount.vz.gay',
      signOutButton: 'Keluar Sesi',
      close: 'Tutup',
      loadingText: 'Memeriksa sesi Akun VZ Anda...',
      howItWorks:
        'Autentikasi menggunakan OIDC PKCE (S256) terstandar di accounts.vz.gay tanpa berbagi rahasia klien di browser.',
      isolatedSessionNote:
        'Token sesi disimpan hanya di memori browser, sedangkan ringkasan proyek Anda tersinkron ke myaccount.vz.gay.',
      profileTitle: 'Profil Akun VZ Aktif',
      mySubmissionsTitle: 'Proyek & Pengajuan Anda',
      emailVerifiedLabel: 'Email terverifikasi',
      emailUnverifiedLabel: 'Email belum terverifikasi',
      authErrorPrefix: 'Autentikasi belum dapat dilanjutkan:',
    },
    palette: {
      placeholder: 'Ketik nama template, demo, stack, atau perintah...',
      noResults: 'Tidak ditemukan item atau perintah yang cocok.',
      openSubmission: 'Buka formulir ajukan kode / permintaan kustom',
      openMainPortal: 'Buka portal utama vz.gay (semua layanan)',
      openAppHub: 'Buka VZ App Hub (app.vz.gay)',
      openPlayHub: 'Buka VZ Play (play.vz.gay)',
      openSso: 'Kelola sesi Akun VZ (accounts.vz.gay)',
      hintNavigate: 'Navigasi',
      hintLaunch: 'Buka / Pilih',
      hintClose: 'Tutup',
    },
    footer: {
      rights: 'vz.gay & jajanserver.com di bawah naungan PT Galeri Langkah Bahagia Yuwana (galbay).',
      umbrellaNote: 'VZ Codeplace (codeplace.vz.gay) · PT Galeri Langkah Bahagia Yuwana (galbay)',
      mainPortalLink: 'vz.gay',
      ssoLink: 'Akun VZ',
      dashboardLink: 'myaccount.vz.gay',
      sponsorLink: 'jajanserver.com (galbay)',
    },
  },
  en: {
    nav: {
      catalog: 'Catalog',
      liveDemos: 'Live Demos',
      guide: 'Guide',
      submitCode: 'Submit Code',
      mainPortal: 'vz.gay Portal',
      profileLink: 'Profile',
      profileMenu: 'VZ Account Session',
      signIn: 'VZ Sign In',
      loadingAuth: 'Loading...',
    },
    controls: {
      themeSystem: 'System',
      themeLight: 'Light',
      themeDark: 'Dark',
      langId: 'ID',
      langEn: 'EN',
    },
    hero: {
      kicker: 'codeplace.vz.gay · vz.gay Source Code & Templates',
      title: 'VZ Codeplace — Source Code, Scripts & *.code.vz.gay Demos',
      subtitle:
        'Discover production-ready source code, edge application boilerplates, and live showcase demos under *.code.vz.gay. Includes README previews, clear licensing, and developer submission workflows.',
      searchPlaceholder:
        'Search source code, tech stack, or demos (e.g., omnipostai, wiyataxlms, lensastudio, jajanan)...',
      searchSubmit: 'Search',
      searchClear: 'Reset',
      searchHint: 'Press / to focus · Cmd/Ctrl+K quick launcher · Enter searches search.vz.gay',
      quickLaunchLabel: 'Live demos:',
      cmdKLabel: 'Quick Launcher',
      ecosystemPrefix: 'Ecosystem:',
    },
    featuredDemos: {
      title: 'Live Interactive Demos',
      subtitle:
        'Test live applications and reference codebases deployed on *.code.vz.gay and custom domains.',
      previewBtn: 'Preview Demo',
      openDirectBtn: 'Open Site',
      specsBtn: 'README & License',
    },
    shelf: {
      savedTitle: 'Saved Items',
      savedEmpty: 'Click the star icon on any listing to bookmark scripts or templates here.',
      recentTitle: 'Recently Viewed',
      clearRecent: 'Clear',
      bookmarkAction: 'Save item',
      unbookmarkAction: 'Remove from saved',
    },
    catalog: {
      title: 'Source Code & Template Catalog',
      subtitle:
        'Filter by product category, tech stack, and demo status. Open any card for technical README and license tiers.',
      categoryLabel: 'Category',
      stackLabel: 'Stack:',
      statusLabel: 'Status:',
      categories: {
        all: 'All',
        ai_automation: 'AI & Automation',
        commerce_marketplace: 'Commerce & Marketplace',
        saas_starters: 'SaaS & Starters',
        creative_media: 'Creative & Media',
        developer_utilities: 'Developer Utilities',
      } as Record<'all' | CodeplaceCategory, string>,
      stacks: {
        all: 'All Stacks',
        react_ts: 'React / TypeScript',
        cloudflare_edge: 'Edge Serverless',
        nextjs_fullstack: 'Next.js / Full-Stack',
        php_laravel: 'PHP / Laravel',
      } as Record<'all' | CodeplaceStack, string>,
      statuses: {
        all: 'All',
        live: 'Live Demo',
        development: 'Under Development',
        coming_soon: 'Coming Soon',
      } as Record<'all' | ServiceStatus, string>,
      cardLaunchDemo: 'Preview Demo',
      cardOpenSite: 'Open Site',
      cardViewDetails: 'Specs & README',
      cardRequestQuote: 'Request / Inquire',
      resetFilters: 'Reset Filters',
      emptyTitle: 'No matching templates or scripts',
      emptyDesc: 'Try adjusting your category, tech stack, status filter, or search query.',
      searchWebFallback: 'Search on search.vz.gay',
    },
    gateways: {
      submitTitle: 'Submit a Script or Request Custom Code',
      submitDesc:
        'Have a *.code.vz.gay template to publish, or need custom architecture and self-hosted server setup?',
      submitCta: 'Open Developer Form',
      ecosystemTitle: 'vz.gay Ecosystem Gateways',
      ecosystemDesc:
        'Explore the main vz.gay service directory or jump to standalone utilities and interactive games.',
    },
    detailModal: {
      close: 'Close',
      tabs: {
        overview: 'Overview & Specs',
        readme: 'README Preview',
        license: 'License & Access',
      },
      primaryDomainLabel: 'Demo / Catalog Domain',
      altDomainsLabel: 'Related / Alternate Domains',
      versionLabel: 'Version',
      deploymentLabel: 'Deployment Targets',
      architectureLabel: 'Architecture Notes',
      highlightsLabel: 'Key Capabilities',
      patternsLabel: 'Domain Patterns',
      sponsorLabel: 'Infrastructure Sponsor',
      copy: 'Copy',
      copied: 'Copied',
      copyLink: 'Copy Item Link',
      linkCopied: 'Link Copied',
      devNotice:
        'This template or script is currently Under Development. Architecture specs, initial README, and planned licensing are available to inspect.',
      comingSoonNotice:
        'This listing is marked Coming Soon and is not yet available. Details below outline the planned architecture and package structure.',
      readmeOverviewTitle: 'Technical Overview',
      readmeRequirementsTitle: 'System Requirements',
      readmeEnvTitle: 'Sample Environment Variables (.env)',
      readmeQuickstartTitle: 'Quickstart Commands',
      licenseIntro:
        'Choose the deployment scope matching your project scale. Use the request form if you need custom modification or managed server setup.',
      requestLicenseBtn: 'Request License / Custom Setup',
      previewDemoBtn: 'Interactive Demo Preview',
      openExternalBtn: 'Open in New Tab',
    },
    demoLauncher: {
      title: 'Live Demo Launcher',
      viewportDesktop: 'Desktop',
      viewportTablet: 'Tablet',
      viewportMobile: 'Mobile',
      openNewTab: 'Open in New Tab',
      close: 'Close',
      loadingText: 'Loading live demo preview...',
      frameNotice:
        'If the target demo restricts embedded frames (X-Frame-Options / CSP), use "Open in New Tab" at top right to view the full experience.',
    },
    submissionDrawer: {
      title: 'Submit Code & Custom Requests',
      subtitle: 'Propose a listing for VZ Codeplace or request bespoke development and setup.',
      close: 'Close',
      modeSubmit: 'Submit Code Listing',
      modeRequest: 'Request Custom Code',
      fieldProjectTitle: 'Script / Project Name',
      fieldProjectPlaceholder: 'e.g., Edge Invoice SaaS Kit',
      fieldEmail: 'Developer / Contact Email',
      fieldEmailPlaceholder: 'name@domain.com',
      fieldStack: 'Primary Tech Stack',
      fieldUrl: 'Live Demo or Repository URL (https://)',
      fieldUrlPlaceholder: 'https://demo.code.vz.gay',
      fieldLicense: 'License Model / Scope',
      fieldNotes: 'Technical Summary / Requirements',
      fieldNotesPlaceholder:
        'Describe key features, deployment targets, or customization requirements...',
      submitButton: 'Submit Inquiry',
      submitting: 'Submitting...',
      validationError:
        'Please enter a project name, a valid email address, and notes of at least 10 characters.',
      urlValidationError: 'Demo or repository URL must be a valid https:// address.',
      successBannerTitle: 'Submission received',
      successBannerMessage:
        'Thank you. The VZ Codeplace team has recorded your inquiry and will follow up via email.',
      directFallbackTitle: 'Or reach out directly:',
      openSupportBtn: 'Open support.vz.gay',
      openMailtoBtn: 'Send via Email',
    },
    developerGuide: {
      title: 'Public Developer Guide',
      subtitle:
        'Complete documentation for setting up templates, integrating VZ Account OIDC PKCE (accounts.vz.gay), choosing license scopes, and submitting scripts to VZ Codeplace.',
      copy: 'Copy',
      copied: 'Copied',
      tabs: {
        quickstart: 'Template Quickstart',
        sso: 'VZ Account (OIDC)',
        licensing: 'Licensing & Scope',
        submission: 'Submission Checklist',
      },
      quickstart: {
        intro:
          'Every template on VZ Codeplace follows a modular structure ready for local development and modern hosting deployment.',
        steps: [
          {
            title: '01. Install Runtime & Dependencies',
            desc: 'Use Node.js 20+ (or PHP 8.2+ for Laravel packages) and install dependencies cleanly via npm install.',
          },
          {
            title: '02. Configure Environment Variables',
            desc: 'Copy .env.example to .env. Prefix only public client keys with VITE_ and keep private API credentials strictly out of client bundles.',
          },
          {
            title: '03. Lock Dev Port & Verify Build',
            desc: 'Pin the local dev port (--port 3000 --strictPort) so OIDC callbacks match reliably, then verify production bundling with npm run build.',
          },
        ],
        snippetTitle: 'Standard React / Vite Project Setup Commands',
      },
      sso: {
        intro:
          'Templates integrated with the vz.gay ecosystem use standard OIDC Authorization Code + PKCE (S256) directly with https://accounts.vz.gay.',
        bullets: [
          'Fetch OIDC discovery metadata from https://accounts.vz.gay/.well-known/openid-configuration for authorization, token, and userinfo endpoints.',
          'Generate a high-entropy code_verifier and SHA-256 code_challenge (code_challenge_method=S256) along with per-request state and nonce checks.',
          'Hold access tokens strictly in React memory (never persist tokens in localStorage) and validate API requests on the backend via JWKS.',
          'Validate returnTo strictly for relative paths starting with / before updating browser history.',
        ],
        snippetTitle: 'VZ Account OIDC PKCE (S256) Integration Example',
        testSsoBtn: 'Open VZ Account',
      },
      licensing: {
        intro:
          'Select the license tier matching your deployment count and commercial distribution needs. Upgrades or custom builds can be requested anytime.',
        tiers: [
          {
            name: 'Personal / Self-Hosted',
            price: 'From $19',
            limit: '1 live domain',
            desc: 'Designed for personal websites, non-client internal utilities, and self-hosted portfolios.',
          },
          {
            name: 'Commercial Team',
            price: 'From $45',
            limit: 'Up to 3 production domains',
            desc: 'Built for paid commercial SaaS apps, small product teams, and full source customization.',
          },
          {
            name: 'Extended / Agency',
            price: 'From $99',
            limit: 'Unlimited client domains',
            desc: 'Grants unlimited client installations plus priority architecture onboarding guidance.',
          },
        ],
      },
      submission: {
        intro:
          'Independent developers can submit production scripts, starter kits, or live showcases for inclusion in codeplace.vz.gay.',
        checklist: [
          'Live preview URLs must resolve over valid HTTPS and remain publicly accessible.',
          'Provide a complete README covering system requirements, sanitized .env.example placeholders, and verified build commands.',
          'Ensure zero private API secrets, dummy user credentials, or hardcoded tokens exist in the codebase.',
          'Specify clear license tiers and supported stacks (React, Next.js, Edge Serverless, or PHP/Laravel).',
        ],
        ctaBtn: 'Submit a Script',
      },
      faq: {
        title: 'Frequently Asked Questions',
        subtitle:
          'Quick answers covering *.code.vz.gay domain rules vs core ecosystem services, licensing, VZ Account OIDC, and code submissions.',
      },
    },
    ssoModal: {
      title: 'VZ Account & Profile',
      subtitle: 'Sign in or manage your VZ Account for codeplace.vz.gay.',
      activePortalLabel: 'Active Portal',
      ssoDomainLabel: 'Identity Provider (OIDC)',
      dashboardLabel: 'User Account Portal',
      loginButton: 'Sign In with VZ Account',
      signupButton: 'Create Account',
      openDashboard: 'Open myaccount.vz.gay',
      signOutButton: 'Sign Out',
      close: 'Close',
      loadingText: 'Checking your VZ Account session...',
      howItWorks:
        'Authentication runs via standard OIDC PKCE (S256) at accounts.vz.gay with zero client secrets exposed in the browser.',
      isolatedSessionNote:
        'Session tokens remain strictly in browser memory while your project activity syncs to myaccount.vz.gay.',
      profileTitle: 'Active VZ Account Profile',
      mySubmissionsTitle: 'Your Submitted Projects',
      emailVerifiedLabel: 'Email verified',
      emailUnverifiedLabel: 'Email not verified',
      authErrorPrefix: 'Authentication could not be completed:',
    },
    palette: {
      placeholder: 'Type a template, live demo, stack, or command...',
      noResults: 'No matching listings or commands found.',
      openSubmission: 'Open developer submit / custom request form',
      openMainPortal: 'Open main vz.gay portal (all services)',
      openAppHub: 'Open VZ App Hub (app.vz.gay)',
      openPlayHub: 'Open VZ Play (play.vz.gay)',
      openSso: 'Manage VZ Account session (accounts.vz.gay)',
      hintNavigate: 'Navigate',
      hintLaunch: 'Launch / Select',
      hintClose: 'Close',
    },
    footer: {
      rights: 'vz.gay & jajanserver.com under PT Galeri Langkah Bahagia Yuwana (galbay).',
      umbrellaNote: 'VZ Codeplace (codeplace.vz.gay) · PT Galeri Langkah Bahagia Yuwana (galbay)',
      mainPortalLink: 'vz.gay',
      ssoLink: 'VZ Account',
      dashboardLink: 'myaccount.vz.gay',
      sponsorLink: 'jajanserver.com (galbay)',
    },
  },
} as const;
