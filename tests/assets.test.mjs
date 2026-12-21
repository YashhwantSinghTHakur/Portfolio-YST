import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

test('entry page loads local resources in dependency order', () => {
  const html = readFileSync('index.html', 'utf8')
  for (const file of ['styles.css', 'data.js', 'app.js']) {
    assert.ok(existsSync(file), file)
    assert.ok(html.includes('"' + file + '"'), file)
  }
  assert.ok(html.indexOf('"data.js"') < html.indexOf('"app.js"'))
})
