import assert from 'node:assert/strict'
import test from 'node:test'
import './build.js'
import { Script } from 'node:vm'

const worker = (await import('./dist/server/index.js')).default
const origin = 'http://localhost'

test('the packaged page contains the map and a valid browser script', async () => {
  const response = await worker.fetch(new Request(origin))
  assert.equal(response.status, 200)
  assert.match(response.headers.get('Content-Type'), /^text\/html/)
  const html = await response.text()
  assert.match(html, /Place order/)
  assert.ok(!html.includes('/*GRAPH*/'))
  const script = html.match(/<script>([\s\S]+?)<\/script>/)[1]
  assert.doesNotThrow(() => new Script(script))
})

test('the packaged endpoint isolates runs and preserves order totals', async () => {
  for (const fault of [false, true, false]) {
    const response = await worker.fetch(new Request(origin + '/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fault }),
    }))
    assert.equal(response.status, 200)
    const [main, pr] = await response.json()
    assert.deepEqual(main.rows, [{ total: 1500 }])
    assert.deepEqual(pr.rows, fault ? [] : [{ total: 1200 }])
    assert.equal(pr.charged, fault ? 0 : 1200)
  }
})
