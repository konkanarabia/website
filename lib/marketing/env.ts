import { SITE_BASE_URL } from '@/lib/corporate-data';
import { isMongoConfigured } from '@/lib/mongodb';
import { geminiModelCandidates } from '@/lib/gemini-generate';

export function getMarketingEnv() {
  const targetUrl = (process.env.MARKETING_TARGET_URL || SITE_BASE_URL).replace(/\/+$/, '');
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || '';
  return {
    targetUrl,
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiModels: geminiModelCandidates(),
    googleClientId: process.env.GOOGLE_CLIENT_ID || '',
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    googleRedirectUri: redirectUri,
    googleGa4PropertyId: process.env.GOOGLE_GA4_PROPERTY_ID || '',
    googleGscSiteUrl: process.env.GOOGLE_GSC_SITE_URL || '',
    googlePageSpeedApiKey: process.env.GOOGLE_PAGESPEED_API_KEY || '',
    cronSecret: process.env.CRON_SECRET || '',
    adminTokenSecret: process.env.ADMIN_TOKEN_SECRET || '',
  };
}

export function getMarketingReadiness() {
  const env = getMarketingEnv();
  return {
    mongodbConfigured: isMongoConfigured(),
    geminiConfigured: Boolean(env.geminiApiKey.trim()),
    geminiModels: env.geminiModels,
    googleOAuthConfigured: Boolean(
      env.googleClientId.trim() &&
        env.googleClientSecret.trim() &&
        env.googleRedirectUri.trim(),
    ),
    ga4PropertyConfigured: Boolean(env.googleGa4PropertyId.trim()),
    gscSiteConfigured: Boolean(env.googleGscSiteUrl.trim()),
    pageSpeedKeyConfigured: Boolean(env.googlePageSpeedApiKey.trim()),
    cronSecretConfigured: Boolean(env.cronSecret.trim()),
    targetWebsiteUrl: env.targetUrl,
  };
}
