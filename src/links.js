export const SISTER_TOOLS = [
  { id: 'sheetfix', href: 'https://jinkimshcn.github.io/sheetfix-local/', label: 'SheetFix Local' },
  { id: 'imgclean', href: 'https://jinkimshcn.github.io/imgclean-local/', label: 'ImgClean Local' },
  { id: 'pdf', href: 'https://jinkimshcn.github.io/pdf-local/', label: 'PDF Local' },
  { id: 'qr', href: 'https://jinkimshcn.github.io/qr-local/', label: 'QRLocal' },
  { id: 'kbeauty', href: 'https://jinkimshcn.github.io/kbeauty-local/', label: 'K-Beauty Local' }
];

export const GUMROAD = {
  en: {
    paid: 'https://jinkim6.gumroad.com/l/devclean-regex-json-ops-toolkit',
    free: 'https://jinkim6.gumroad.com/l/devclean-regex-json-cheatsheet-free'
  },
  ko: {
    paid: 'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-automation-toolkit',
    free: 'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-cheatsheet-free'
  }
};

export const UTM_SOURCE = 'devclean-local';

export const RESULT_CTA = {
  paid: {
    medium: 'result_cta',
    campaign: 'primary_paid'
  },
  free: {
    medium: 'result_cta',
    campaign: 'secondary_free'
  }
};

export const FOOTER_FREE = {
  medium: 'footer_cta',
  campaign: 'pack_free'
};

export function utmLang(lang) {
  return lang === 'en' ? 'en' : 'kr';
}

export function sisterHref(tool, campaign = 'footer') {
  const params = new URLSearchParams({
    utm_source: UTM_SOURCE,
    utm_medium: 'sister_cta',
    utm_campaign: campaign
  });
  return `${tool.href}?${params.toString()}`;
}

export function gumroadUrl(lang, offer, { medium, campaign }) {
  const pack = GUMROAD[lang === 'en' ? 'en' : 'ko'];
  const params = new URLSearchParams({
    utm_source: UTM_SOURCE,
    utm_medium: medium,
    utm_campaign: campaign,
    utm_content: utmLang(lang)
  });
  return `${pack[offer]}?${params.toString()}`;
}

export function gumroadLinks(lang, medium = 'footer_cta', campaignPrefix = 'pack') {
  return {
    paid: gumroadUrl(lang, 'paid', { medium, campaign: `${campaignPrefix}_paid` }),
    free: gumroadUrl(lang, 'free', { medium, campaign: `${campaignPrefix}_free` })
  };
}

export function resultCtaLinks(lang) {
  return {
    primary: 'paid',
    paid: gumroadUrl(lang, 'paid', RESULT_CTA.paid),
    free: gumroadUrl(lang, 'free', RESULT_CTA.free)
  };
}

export function footerFreeLink(lang) {
  return gumroadUrl(lang, 'free', FOOTER_FREE);
}
