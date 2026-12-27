import { productSkuSource as sku } from './products';

export const browserRoutes = [
  ['GET', /^blog(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/],
  ['GET', /^commerce\/capabilities$/],
  ['POST', /^discounts\/quote$/],
  ['GET', /^orders(?:\/[0-9a-f-]{36})?$/],
  ['POST', /^orders(?:\/[0-9a-f-]{36}\/(?:payments|simulate|refund-request|cancel))?$/],
  ['GET', /^account\/orders$/],
  ['GET', /^payments\/zarinpal\/return$/],
  ['GET', new RegExp(`^products(?:/${sku})?$`)],
  [
    'POST',
    /^auth\/(?:challenge|claim|login|logout|session\/rotate|password-reset\/(?:complete|otp)|otp\/(?:request|verify)|claim\/otp\/request)$/,
  ],
  [
    'GET',
    /^account(?:\/(?:devices|device-list|licenses|movable-licenses|entitlements|security))?$/,
  ],
  ['POST', /^account\/(?:device-label|switch-device|licenses\/move)$/],
  ['POST', /^device-pairings\/[0-9a-f-]{36}\/(?:preview|confirm|cancel)$/],
  ['POST', /^account\/security\/(?:otp|password|mobile)$/],
] as const;
export function allowedBrowserRoute(method: string, path: string) {
  return (
    !/[%\\?#]/.test(path) &&
    browserRoutes.some(([verb, pattern]) => verb === method && pattern.test(path))
  );
}
export function backendBase(value: string) {
  const url = new URL(value);
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    !['localhost', '127.0.0.1', 'api'].includes(url.hostname) ||
    url.port !== '3100' ||
    url.pathname !== '/api/v2/' ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw new Error('Local backend destination required');
  return url;
}
