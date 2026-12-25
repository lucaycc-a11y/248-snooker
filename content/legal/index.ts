import type { Locale } from '@/i18n/enabled-locales'
import type { LegalDocument } from './types'
import { termsZhHK } from './terms.zh-HK'
import { termsZhCN } from './terms.zh-CN'
import { termsEn } from './terms.en'
import { websiteTermsZhHK } from './website-terms.zh-HK'
import { websiteTermsZhCN } from './website-terms.zh-CN'
import { websiteTermsEn } from './website-terms.en'
import { privacyZhHK } from './privacy.zh-HK'
import { privacyZhCN } from './privacy.zh-CN'
import { privacyEn } from './privacy.en'
import { accessibilityZhHK } from './accessibility.zh-HK'
import { accessibilityZhCN } from './accessibility.zh-CN'
import { accessibilityEn } from './accessibility.en'
import { refundPolicyZhHK } from './refund-policy.zh-HK'
import { refundPolicyZhCN } from './refund-policy.zh-CN'
import { refundPolicyEn } from './refund-policy.en'
import { deliveryPolicyZhHK } from './delivery-policy.zh-HK'
import { deliveryPolicyZhCN } from './delivery-policy.zh-CN'
import { deliveryPolicyEn } from './delivery-policy.en'
import { brandStatementZhHK } from './brand-statement.zh-HK'
import { brandStatementZhCN } from './brand-statement.zh-CN'
import { brandStatementEn } from './brand-statement.en'
import { cookiePolicyZhHK } from './cookie-policy.zh-HK'
import { cookiePolicyZhCN } from './cookie-policy.zh-CN'
import { cookiePolicyEn } from './cookie-policy.en'
import { spacePilotZhHK } from './space-pilot.zh-HK'
import { spacePilotZhCN } from './space-pilot.zh-CN'
import { spacePilotEn } from './space-pilot.en'
import { securityZhHK } from './security.zh-HK'
import { securityZhCN } from './security.zh-CN'
import { securityEn } from './security.en'

// Registry of the 7 legal documents × 3 locales = 21 static files. zh-HK is
// the canonical source; zh-CN and en are faithful 1:1 translations (same
// section count/structure, translated by a human-reviewed pass — never
// machine-summarized). No ja variant exists (ja was dropped site-wide).
//
// These are plain build-time constants — no runtime DB fetch. See
// content/legal/verify-section-counts.ts for the structural parity check
// that must pass across all 3 locales for each document.
//
// Note: Locale type includes ALL_LOCALES (zh-HK, zh-CN, en) even though only
// zh-HK is currently enabled. Legal documents remain accessible via direct URL
// but closed locales redirect to zh-HK at the middleware level.

export type LegalDocId = 'terms' | 'website_terms' | 'privacy' | 'accessibility' | 'refund_policy' | 'delivery_policy' | 'brand_statement' | 'cookie_policy' | 'space_pilot' | 'security'

const REGISTRY: Record<LegalDocId, Record<Locale, LegalDocument>> = {
  terms: {
    'zh-HK': termsZhHK,
    'zh-CN': termsZhCN,
    en: termsEn,
  },
  website_terms: {
    'zh-HK': websiteTermsZhHK,
    'zh-CN': websiteTermsZhCN,
    en: websiteTermsEn,
  },
  privacy: {
    'zh-HK': privacyZhHK,
    'zh-CN': privacyZhCN,
    en: privacyEn,
  },
  accessibility: {
    'zh-HK': accessibilityZhHK,
    'zh-CN': accessibilityZhCN,
    en: accessibilityEn,
  },
  refund_policy: {
    'zh-HK': refundPolicyZhHK,
    'zh-CN': refundPolicyZhCN,
    en: refundPolicyEn,
  },
  delivery_policy: {
    'zh-HK': deliveryPolicyZhHK,
    'zh-CN': deliveryPolicyZhCN,
    en: deliveryPolicyEn,
  },
  brand_statement: {
    'zh-HK': brandStatementZhHK,
    'zh-CN': brandStatementZhCN,
    en: brandStatementEn,
  },
  cookie_policy: {
    'zh-HK': cookiePolicyZhHK,
    'zh-CN': cookiePolicyZhCN,
    en: cookiePolicyEn,
  },
  space_pilot: {
    'zh-HK': spacePilotZhHK,
    'zh-CN': spacePilotZhCN,
    en: spacePilotEn,
  },
  security: {
    'zh-HK': securityZhHK,
    'zh-CN': securityZhCN,
    en: securityEn,
  },
}

export function getLegalDocument(docId: LegalDocId, locale: Locale): LegalDocument {
  return REGISTRY[docId][locale] ?? REGISTRY[docId]['zh-HK']
}

export function getAllLegalDocuments(locale: Locale): Record<LegalDocId, LegalDocument> {
  return {
    terms: getLegalDocument('terms', locale),
    website_terms: getLegalDocument('website_terms', locale),
    privacy: getLegalDocument('privacy', locale),
    accessibility: getLegalDocument('accessibility', locale),
    refund_policy: getLegalDocument('refund_policy', locale),
    delivery_policy: getLegalDocument('delivery_policy', locale),
    brand_statement: getLegalDocument('brand_statement', locale),
    cookie_policy: getLegalDocument('cookie_policy', locale),
    space_pilot: getLegalDocument('space_pilot', locale),
    security: getLegalDocument('security', locale),
  }
}
