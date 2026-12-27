// Starts the built full site against a mock service and proves its boundary: customer API routes
// are forwarded, administration and desktop routes never are, and the payment simulator is absent,
// even when the service claims to be in its simulator mode. Run after `npm run build`.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import http from 'node:http';

const id = '10000000-0000-4000-8000-000000000001',
  origin = 'http://localhost:3200',
  token = 'A'.repeat(43),
  seen = [];
const product = {
  sku: 'YARIZAN-G1',
  grade: 1,
  title_fa: 'نمونه',
  publication_status: 'published',
  price_irr: 1000,
  promotion: null,
};
const capabilities = {
  mode: 'fake',
  checkout_enabled: true,
  real_payments_enabled: false,
  sandbox: false,
  test_price_irr: null,
  currency: 'IRR',
  enabled_capabilities: ['PRODUCTION_CORE', 'CUSTOMER_AUTH', 'ADMIN_AUTH', 'LIVE_COMMERCE'],
};
const api = http
  .createServer((request, response) => {
    seen.push({ method: request.method, url: request.url, cookie: request.headers.cookie ?? '' });
    const route = request.url.split('?')[0].replace('/api/v2/', '');
    const body =
      route === 'commerce/capabilities'
        ? capabilities
        : route === 'products'
          ? [product]
          : route === 'blog'
            ? { posts: [] }
            : route === 'payments/zarinpal/return'
              ? { order_id: id }
              : {};
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify(body));
  })
  .listen(3100, '127.0.0.1');
const web = spawn(process.execPath, ['.output/server/index.mjs'], {
  env: {
    ...process.env,
    NODE_ENV: 'production',
    HOST: '127.0.0.1',
    PORT: '3200',
    YARIZAN_SITE_MODE: 'full',
    // A build-time switch must have no effect at run time.
    YARIZAN_TEST_PAYMENT_SIMULATOR: 'yes',
    NUXT_WEB_ORIGIN: origin,
    NUXT_API_BASE: 'http://127.0.0.1:3100/api/v2/',
  },
  stdio: ['ignore', 'ignore', 'inherit'],
});
const get = (path, options = {}) => fetch(origin + path, { redirect: 'manual', ...options });
const post = (path, from = origin) =>
  get(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(from ? { origin: from } : {}) },
    body: '{}',
  });
let passed = 0,
  failed = 0;
async function check(name, run) {
  try {
    await run();
    passed++;
  } catch (error) {
    failed++;
    console.log('FAIL', name, error.message.split('\n')[0]);
  }
}
try {
  for (let n = 0; n < 60; n++) {
    if (
      await get('/healthz').then(
        (r) => r.ok,
        () => false,
      )
    )
      break;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  for (const path of [
    '/',
    '/products',
    '/download',
    '/support',
    '/legal',
    '/blog',
    '/login',
    '/connect',
    '/reset-password',
    '/checkout?sku=YARIZAN-G1',
  ])
    await check('page ' + path, async () =>
      assert.ok([200, 503].includes((await get(path)).status)),
    );
  await check('home page renders', async () => assert.equal((await get('/')).status, 200));
  await check('no administration page', async () => {
    for (const path of ['/zanyari', '/zanyari/login', '/zanyari/customers'])
      assert.equal((await get(path)).status, 404);
  });
  await check('customer route forwarded with the customer cookie only', async () => {
    const cookie = `yz_customer=${token}; yz_admin=${token}; other=1`;
    assert.equal((await get('/api/v2/account', { headers: { cookie } })).status, 200);
    assert.equal(seen.at(-1).url, '/api/v2/account');
    assert.equal(seen.at(-1).cookie, 'yz_customer=' + token);
  });
  await check('own origin required for changes', async () => {
    const before = seen.length;
    assert.equal((await post('/api/v2/auth/login', 'https://other.invalid')).status, 403);
    assert.equal((await post('/api/v2/auth/login', null)).status, 403);
    assert.equal(seen.length, before);
    assert.equal((await post('/api/v2/auth/login')).status, 200);
  });
  for (const [method, path] of [
    ['GET', 'admin/auth/session'],
    ['POST', 'admin/auth/login'],
    ['GET', 'admin/customers'],
    ['POST', 'admin/blog/images'],
    ['GET', 'desktop/entitlements'],
    ['POST', 'devices/challenges'],
    ['GET', '%2e%2e/admin/customers'],
    ['POST', `orders/${id}/simulate`],
  ])
    await check('never forwarded: ' + path, async () => {
      const before = seen.length;
      const response =
        method === 'GET' ? await get('/api/v2/' + path) : await post('/api/v2/' + path);
      assert.equal(response.status, 404);
      assert.ok(!seen.slice(before).some((r) => /admin|desktop|devices|simulate/.test(r.url)));
    });
  await check('no simulator page', async () =>
    assert.equal((await get('/payment/simulate?order=' + id)).status, 404),
  );
  await check('no simulator in the built files', async () => {
    for (const file of await readdir('.output', { recursive: true }))
      if (/\.(?:m?js|json)$/.test(file) && !/node_modules/.test(file))
        assert.ok(
          !(await readFile('.output/' + file, 'utf8')).includes('تأیید پرداخت آزمایشی'),
          file,
        );
  });
  await check('payment return leads to the order result', async () => {
    const response = await get(`/payment/return?Authority=A${'0'.repeat(35)}&Status=OK`);
    assert.equal(response.status, 303);
    assert.equal(response.headers.get('location'), '/payment/result?order=' + id);
  });
  await check('malformed payment return refused', async () =>
    assert.equal((await get('/payment/return?Authority=x')).status, 400),
  );
} finally {
  web.kill();
  api.close();
  api.closeAllConnections();
}
console.log(`Boundary check: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
