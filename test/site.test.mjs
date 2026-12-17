import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

// The release is a plain static site: assets, pages and local browser storage only.
test('static shell ships without server routes or a leaderboard', async () => {
  const html = await readFile('dist/index.html', 'utf8')
  assert.match(html, /<script type="module" crossorigin src="\.\/assets\/[^"]+\.js"><\/script>/)
  assert.match(html, /<link rel="stylesheet" crossorigin href="\.\/assets\/[^"]+\.css">/)
  assert.match(html, /href="privacy\.html"/)
  assert.ok(existsSync('dist/privacy.html'))
  assert.ok(!existsSync('dist/leaderboard.html'))
  for (const page of ['index.html', 'privacy.html']) {
    assert.doesNotMatch(await readFile(`dist/${page}`, 'utf8'), /\/api\//)
  }
})
