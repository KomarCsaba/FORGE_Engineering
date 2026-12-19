import tailwindcss from '@tailwindcss/vite'
import { publicContentSecurityPolicy } from './server/utils/forgeCsp'

/**
 * Security headers for every page. Public pages are prerendered, so their policy cannot carry a
 * per-request nonce; Nuxt's two small inline bootstrap scripts need 'unsafe-inline'. Public pages
 * render no visitor-supplied data. The staff dashboard, which does, replaces this policy with a
 * strict per-request nonce policy (server/plugins/forge-admin-csp.ts); API routes send their own.
 */
const securityHeaders = {
  'content-security-policy': publicContentSecurityPolicy,
  'strict-transport-security': 'max-age=63072000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'cross-origin-opener-policy': 'same-origin',
}

/**
 * With content management on, content pages are rendered on request and cached by the CDN for a
 * minute, so publishing shows within about a minute without a rebuild. With it off (the default),
 * every page is prerendered from the content built into the code, as before.
 */
const cmsEnabled = process.env.NUXT_PUBLIC_CMS_ENABLED === 'true'
const contentPageCache = { 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=600' }
const prerenderRoutes = [
  '/hu', '/en', '/hu/projects', '/en/projects', '/hu/services', '/en/services', '/hu/engineering', '/en/engineering',
  '/hu/process', '/en/process', '/hu/sustainability', '/en/sustainability', '/hu/about', '/en/about', '/hu/team', '/en/team',
  '/hu/careers', '/en/careers', '/hu/insights', '/en/insights', '/hu/request-quote', '/en/request-quote', '/hu/contact', '/en/contact',
  '/sitemap.xml', '/robots.txt',
]

/**
 * FORGE Engineering – Nuxt 4 konfiguráció.
 * Kétnyelvű (/hu, /en) útválasztás, Tailwind CSS v4 designrendszer,
 * önálló betűtípus-csomagolás és alapértelmezett noindex védelem a demonstrációs koncepcióhoz.
 */
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  modules: [
    '@nuxtjs/i18n',
    '@nuxt/image',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxt/eslint',
    // Vercel környezetben aktiválódik, így helyben és Netlify-on nem okoz 404-es /_vercel/insights/script.js konzolos hibát
    ...(process.env.VERCEL ? ['@vercel/analytics/nuxt'] : []),
  ],

  features: {
    inlineStyles: true,
  },

  css: [
    '@fontsource/barlow-condensed/latin-600.css',
    '@fontsource/barlow-condensed/latin-ext-600.css',
    '@fontsource/barlow-condensed/latin-700.css',
    '@fontsource/barlow-condensed/latin-ext-700.css',
    '@fontsource/ibm-plex-sans/latin-400.css',
    '@fontsource/ibm-plex-sans/latin-ext-400.css',
    '@fontsource/ibm-plex-sans/latin-500.css',
    '@fontsource/ibm-plex-sans/latin-ext-500.css',
    '@fontsource/ibm-plex-sans/latin-600.css',
    '@fontsource/ibm-plex-sans/latin-ext-600.css',
    '@fontsource/ibm-plex-sans/latin-700.css',
    '@fontsource/ibm-plex-sans/latin-ext-700.css',
    '@fontsource/ibm-plex-mono/latin-400.css',
    '@fontsource/ibm-plex-mono/latin-ext-400.css',
    '@fontsource/ibm-plex-mono/latin-600.css',
    '@fontsource/ibm-plex-mono/latin-ext-600.css',
    '~/assets/css/main.css',
  ],

  vite: {
    plugins: [tailwindcss()],
  },

  runtimeConfig: {
    supabaseUrl: '',
    supabasePublishableKey: '',
    supabaseSecretKey: '',
    inquiryRateLimitSecret: '',
    staffAuthOrigin: process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '',
    staffEmailEnabled: false,
    // Transactional email (confirmations and staff notifications). Off until SMTP is configured and tested.
    emailEnabled: false,
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPassword: '',
    emailFrom: '',
    emailReplyTo: '',
    public: {
      realCompanyMode: process.env.NUXT_PUBLIC_REAL_COMPANY_MODE === 'true',
      inquiriesEnabled: process.env.NUXT_PUBLIC_INQUIRIES_ENABLED === 'true',
      contactEnabled: process.env.NUXT_PUBLIC_CONTACT_ENABLED === 'true',
      careersEnabled: process.env.NUXT_PUBLIC_CAREERS_ENABLED === 'true',
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://forge-engineering.example.com',
      allowIndexing: process.env.NUXT_PUBLIC_ALLOW_INDEXING === 'true',
      // Pauses new form submissions (in-flight ones still finish) and shows a contact notice.
      maintenanceMode: process.env.NUXT_PUBLIC_MAINTENANCE_MODE === 'true',
      // Reads site content from Supabase and enables the dashboard's Content tab (docs/operations.md).
      cmsEnabled,
    },
  },

  i18n: {
    baseUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://forge-engineering.example.com',
    strategy: 'prefix',
    defaultLocale: 'hu',
    rootRedirect: 'hu',
    detectBrowserLanguage: false,
    restructureDir: 'i18n',
    langDir: 'locales',
    locales: [
      {
        code: 'hu',
        language: 'hu-HU',
        name: 'HU',
        file: 'hu.json',
      },
      {
        code: 'en',
        language: 'en-US',
        name: 'EN',
        file: 'en.json',
      },
    ],
  },

  image: {
    quality: 84,
    format: ['webp', 'jpg'],
    screens: {
      xs: 375,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1440,
    },
  },

  routeRules: {
    ...(cmsEnabled ? { '/hu/**': { headers: contentPageCache }, '/en/**': { headers: contentPageCache } } : {}),
    '/hu/admin': { prerender: false, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' } },
    '/en/admin': { prerender: false, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' } },
    '/hu/privacy': { headers: { 'x-robots-tag': 'noindex, nofollow' } },
    '/en/privacy': { headers: { 'x-robots-tag': 'noindex, nofollow' } },
    '/forge-staff-auth': { prerender: false, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' } },
    '/api/forge/**': { prerender: false, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } },
    // Published content only; the handler sets a short CDN cache.
    '/api/forge/content/**': { prerender: false, headers: { 'x-robots-tag': 'noindex' } },
    '/media/**': { prerender: false },
    '/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/_ipx/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/images/**': { headers: { 'cache-control': 'public, max-age=2592000' } },
  },

  // Production-only, so Vite's dev server and hot reload keep working locally.
  $production: {
    routeRules: {
      '/**': { headers: securityHeaders },
    },
  },

  nitro: {
    // Hard time limit for every server request on Vercel; backend calls already time out at 15 s.
    vercel: { functions: { maxDuration: 60 } },
    compressPublicAssets: {
      gzip: true,
      brotli: true,
    },
    prerender: {
      // A Vercel képoptimalizálási végpontját a platform futásidőben szolgálja ki.
      ignore: ['/_vercel/image'],
      crawlLinks: !cmsEnabled,
      routes: cmsEnabled ? ['/robots.txt'] : prerenderRoutes,
    },
  },

  app: {
    head: {
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#17191C' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      ],
    },
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },
})
