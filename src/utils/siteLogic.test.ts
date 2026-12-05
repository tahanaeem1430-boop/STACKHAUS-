import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDeliveryPipelineStages,
  buildSeoVelocityData,
  buildStackTreeData,
  computeTiltTransform,
  detectLanguageHint,
  formatRouteHash,
  formatWhatsAppUrl,
  isRtlLanguage,
  mergeSiteContent,
  parseRouteHash,
  sanitizeExternalUrl,
  validateInquiry,
} from './siteLogic';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteData';

test('isRtlLanguage detects Arabic and Urdu scripts and language codes', () => {
  assert.equal(isRtlLanguage('ar'), true);
  assert.equal(isRtlLanguage('ur'), true);
  assert.equal(isRtlLanguage('مرحبا بكم في STACKHAUS'), true);
  assert.equal(isRtlLanguage('مجھے ویب سائٹ بنوانی ہے'), true);
  assert.equal(isRtlLanguage('Hello world'), false);
  assert.equal(isRtlLanguage('en'), false);
});

test('detectLanguageHint recognizes supported scripts and language phrases', () => {
  assert.equal(detectLanguageHint('Hello, what are your SEO packages?'), 'en');
  assert.equal(detectLanguageHint('میری کمپنی کے لیے ویب سائٹ بنوانی ہے'), 'ur');
  assert.equal(detectLanguageHint('मुझे अपनी कंपनी के लिए वेबसाइट बनवानी है'), 'hi');
  assert.equal(detectLanguageHint('ウェブサイト開発とSEOの料金を教えてください'), 'ja');
  assert.equal(detectLanguageHint('Guten Tag, können Sie eine Webseite entwickeln?'), 'de');
  assert.equal(detectLanguageHint('Goedendag, ik wil graag een website laten bouwen'), 'nl');
  assert.equal(detectLanguageHint('مرحبا أريد تصميم موقع إلكتروني وتحسين محركات البحث'), 'ar');
});

test('validateInquiry checks name, email, phone, and message length', () => {
  const invalid = validateInquiry({
    name: 'A',
    email: 'not-an-email',
    phone: 'abc',
    message: 'hi',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.message);

  const valid = validateInquiry({
    name: 'Saad Khan',
    email: 'saad@example.com',
    phone: '+1 555 890 4312',
    message: 'Looking for an Advanced package with D3 analytics.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('formatWhatsAppUrl and sanitizeExternalUrl block unsafe URLs', () => {
  assert.equal(
    formatWhatsAppUrl('+1 (555) 890-4312', 'Hello STACKHAUS'),
    'https://wa.me/15558904312?text=Hello%20STACKHAUS'
  );
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '#');
  assert.equal(sanitizeExternalUrl('data:text/html,<script>'), '#');
  assert.equal(sanitizeExternalUrl('https://stackhaus.io/blog'), 'https://stackhaus.io/blog');
});

test('buildStackTreeData returns STACKHAUS engineering hierarchy', () => {
  const tree = buildStackTreeData();
  assert.equal(tree.name, 'STACKHAUS Core');
  assert.equal(tree.children?.length, 3);
  assert.ok(tree.children?.some((c) => c.name.includes('D3.js')));
  assert.ok(tree.children?.some((c) => c.name.includes('Python')));
});

test('mergeSiteContent preserves defaults when partial fields are omitted', () => {
  const updated = mergeSiteContent(DEFAULT_SITE_CONTENT, {
    brandName: 'STACKHAUS Studio',
    hero: {
      ...DEFAULT_SITE_CONTENT.hero,
      headline: 'Updated Headline',
    },
  });
  assert.equal(updated.brandName, 'STACKHAUS Studio');
  assert.equal(updated.hero.headline, 'Updated Headline');
  assert.equal(updated.packages.length, DEFAULT_SITE_CONTENT.packages.length);
});

test('computeTiltTransform clamps inputs and computes mirrored 3D angles and spotlight center', () => {
  const neutral = computeTiltTransform(0, 0, 10);
  assert.deepEqual(neutral, { rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  const clamped = computeTiltTransform(4, -3, 10);
  assert.deepEqual(clamped, { rotateX: 10, rotateY: 10, glowX: 92, glowY: 8 });
});

test('buildSeoVelocityData and buildDeliveryPipelineStages return ordered progression data', () => {
  const series = buildSeoVelocityData();
  assert.equal(series.length, 6);
  assert.ok(series[5].stackhausTraffic > series[0].stackhausTraffic);
  assert.ok(series[5].stackhausLcpMs < series[0].stackhausLcpMs);

  const stages = buildDeliveryPipelineStages();
  assert.equal(stages.length, 4);
  assert.equal(stages[0].step, '01');
  assert.equal(stages[3].step, '04');
});

test('parseRouteHash and formatRouteHash normalize known and unknown routes safely', () => {
  assert.equal(parseRouteHash('#/services'), 'services');
  assert.equal(parseRouteHash('#lab'), 'lab');
  assert.equal(parseRouteHash('#/unknown-route'), 'overview');
  assert.equal(parseRouteHash(''), 'overview');
  assert.equal(formatRouteHash('overview'), '#/');
  assert.equal(formatRouteHash('work'), '#/work');
});
