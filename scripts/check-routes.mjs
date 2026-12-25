import assert from 'node:assert/strict';

const origin = new URL(process.argv[2] ?? 'https://putaoso.com');
for (const [path, status] of [
  ['/riesling.html', 307],
  ['/riesling/', 307],
  ['/riesling', 200],
  ['/missing-putaoso-route-check', 404],
]) {
  const response = await fetch(new URL(path, origin), {
    redirect: 'manual',
    signal: AbortSignal.timeout(10000),
  });
  await response.body?.cancel();
  const location = response.headers.get('location');
  console.log(response.url, response.status, location ?? '');
  assert.equal(response.status, status, path);
  if (status === 307) {
    assert(location, `${path}: missing Location`);
    assert.equal(new URL(location, response.url).href, new URL('/riesling', origin).href, path);
  }
}
