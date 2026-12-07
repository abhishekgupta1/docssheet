// @ts-check
import {themes as prismThemes} from 'prism-react-renderer';
import {GOATCOUNTER_CODE, ADSENSE_CLIENT, GSC_VERIFICATION} from './src/data/site.js';


/**
 * Analytics + ads are injected here only when switched on in src/data/site.js.
 * GoatCounter is cookieless. The AdSense loader script is emitted as soon as a
 * real ADSENSE_CLIENT is set (needed for site verification / review); actual
 * ad units (<AdSlot>) stay gated behind ADS_ENABLED and render nothing until
 * the account is approved and that flag is flipped.
 */
const ADSENSE_ON =
  !!ADSENSE_CLIENT && !ADSENSE_CLIENT.endsWith('0000000000000000');

const conditionalHeadTags = [
  // Google Consent Mode v2 — MUST run before any Google tag (AdSense / GA).
  // Everything starts denied; src/components/ConsentBanner flips these to
  // 'granted' via gtag('consent','update',...) once the visitor accepts, and
  // this inline block re-applies a stored "accepted" choice on later page loads.
  {
    tagName: 'script',
    attributes: {},
    innerHTML: `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      window.gtag = window.gtag || gtag;
      gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
        wait_for_update: 500
      });
      try {
        if (localStorage.getItem('site:ad-consent') === 'accepted') {
          gtag('consent', 'update', {
            ad_storage: 'granted',
            ad_user_data: 'granted',
            ad_personalization: 'granted',
            analytics_storage: 'granted'
          });
        }
      } catch (e) {}
    `,
  },
  {
    tagName: 'link',
    attributes: {rel: 'icon', type: 'image/png', sizes: '32x32', href: '/img/favicon-32x32.png'},
  },
  {
    tagName: 'link',
    attributes: {rel: 'icon', type: 'image/png', sizes: '16x16', href: '/img/favicon-16x16.png'},
  },
  ...(GOATCOUNTER_CODE
    ? [
        {
          tagName: 'script',
          attributes: {
            'data-goatcounter': `https://${GOATCOUNTER_CODE}.goatcounter.com/count`,
            async: true,
            src: '//gc.zgo.at/count.js',
          },
        },
      ]
    : []),
  ...(GSC_VERIFICATION
    ? [{tagName: 'meta', attributes: {name: 'google-site-verification', content: GSC_VERIFICATION}}]
    : []),
  ...(ADSENSE_ON
    ? [
        {
          tagName: 'meta',
          attributes: {name: 'google-adsense-account', content: ADSENSE_CLIENT},
        },
        {
          tagName: 'script',
          attributes: {
            async: 'true',
            src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`,
            crossorigin: 'anonymous',
          },
        },
      ]
    : []),
];

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'docssheet',
  tagline: 'Docs & cheat sheets for testing, reliability, and AI',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: 'https://docssheet.com',
  baseUrl: '/',

  organizationName: 'abhishekgupta1',
  projectName: 'docssheet',
  deploymentBranch: 'gh-pages',
  trailingSlash: false,

  onBrokenLinks: 'throw',

  // Renders ```mermaid fences (used in the tooling-landscape guide).
  markdown: {
    mermaid: true,
    // Docusaurus 3.10's `future.v4` turns MDX1 compat off by default; the
    // content relies on `{#custom-id}` headings, HTML comments and `:::`
    // admonitions, so keep it on explicitly.
    mdx1Compat: {
      comments: true,
      admonitions: true,
      headingIds: true,
    },
  },

  headTags: conditionalHeadTags,

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          path: './docs',
          routeBasePath: 'docs',
          sidebarPath: './sidebars.js',
          // "Edit this page" + "Last updated" footer on every doc. Dates come
          // from git history, so CI checks out with fetch-depth: 0.
          editUrl: 'https://github.com/abhishekgupta1/docssheet/edit/main/',
          showLastUpdateTime: true,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          lastmod: 'date',
          changefreq: 'weekly',
          priority: 0.5,
          filename: 'sitemap.xml',
        },
        // Google Analytics (GA4) is NOT configured here: the preset's gtag
        // plugin would load GA before consent. Set GA4_ID in src/data/site.js;
        // src/utils/analytics.js loads it only after the visitor accepts.
      }),
    ],
  ],

  // GA4 learning-engagement events (no-op until GA4_ID is set + consented).
  clientModules: ['./src/clientModules/analytics.js'],

  plugins: [
    [
      '@docusaurus/plugin-content-docs',
      /** @type {import('@docusaurus/plugin-content-docs').Options} */
      ({
        id: 'cheatsheets',
        path: 'cheatsheets',
        routeBasePath: 'cheatsheets',
        sidebarPath: './sidebarsCheatsheets.js',
        editUrl: 'https://github.com/abhishekgupta1/docssheet/edit/main/',
        showLastUpdateTime: true,
      }),
    ],
    [
      '@docusaurus/plugin-pwa',
      {
        debug: false,
        offlineModeActivationStrategies: [
          'appInstalled',
          'standalone',
          'queryString',
        ],
        pwaHead: [
          {tagName: 'link', rel: 'manifest', href: '/manifest.json'},
          {tagName: 'meta', name: 'theme-color', content: '#FFC933'},
          {tagName: 'meta', name: 'apple-mobile-web-app-capable', content: 'yes'},
          {
            tagName: 'meta',
            name: 'apple-mobile-web-app-status-bar-style',
            content: '#000',
          },
          {tagName: 'link', rel: 'apple-touch-icon', href: '/img/apple-touch-icon-180x180.png'},
          {tagName: 'link', rel: 'mask-icon', href: '/img/logo-icon.svg', color: '#FFC933'},
        ],
      },
    ],
    // Per-page Open Graph images, generated at build time. Best-effort:
    // never breaks the build. Remove this line to disable.
    './plugins/og-image',
    // Flat index of every doc, powering the /library page.
    './plugins/docs-index',
  ],

  themes: [
    '@docusaurus/theme-mermaid',
    [
      '@easyops-cn/docusaurus-search-local',
      {
        indexDocs: true,
        indexBlog: false,
        indexPages: true,
        docsRouteBasePath: ['docs', 'cheatsheets'],
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/og-image.png',
      metadata: [
        {name: 'twitter:card', content: 'summary_large_image'},
        {property: 'og:type', content: 'website'},
        // Google Search Console verification: not set up yet. Add it later via a
        // DNS TXT record at the registrar, or re-add a
        // {name: 'google-site-verification', content: '<token>'} entry here.
      ],
      colorMode: {
        defaultMode: 'light',
        respectPrefersColorScheme: false,
      },
      navbar: {
        title: 'docssheet',
        logo: {
          alt: 'docssheet logo',
          src: 'img/logo-icon.svg',
        },
        items: [
          {type: 'docSidebar', sidebarId: 'docs', label: 'Docs', position: 'left'},
          {type: 'docSidebar', docsPluginId: 'cheatsheets', sidebarId: 'cheatsheets', label: 'Cheat Sheets', position: 'left'},
          {
            type: 'dropdown',
            label: 'Explore',
            position: 'left',
            items: [
              {to: '/library', label: 'Library'},
              {to: '/roadmap', label: 'Skill Roadmap'},
              {to: '/skills', label: 'Skills Matrix'},
              {to: '/dashboard', label: 'Progress Dashboard'},
              {to: '/start', label: 'Pick Your Focus'},
            ],
          },
          // Right side of the navbar is just the (wide) search bar + the theme
          // toggle — layout/ordering handled in src/css/custom.css.
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Content',
            items: [
              {label: 'Docs', to: '/docs/intro'},
              {label: 'Cheat Sheets', to: '/cheatsheets'},
            ],
          },
          {
            title: 'Explore',
            items: [
              {label: 'Library', to: '/library'},
              {label: 'Skill Roadmap', to: '/roadmap'},
              {label: 'Skills Matrix', to: '/skills'},
              {label: 'Progress Dashboard', to: '/dashboard'},
              {label: 'Pick Your Focus', to: '/start'},
            ],
          },
          {
            title: 'Site',
            items: [
              {label: 'About', to: '/about'},
              {label: 'Contact', to: '/contact'},
              {label: 'GitHub', href: 'https://github.com/abhishekgupta1'},
            ],
          },
          {
            title: 'Legal',
            items: [
              {label: 'Privacy Policy', to: '/privacy'},
              {label: 'Terms of Service', to: '/terms'},
              {label: 'Cookie Policy', to: '/cookie-policy'},
              {label: 'Disclaimer', to: '/disclaimer'},
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} docssheet. Content is original work; third-party names and trademarks belong to their owners.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;
