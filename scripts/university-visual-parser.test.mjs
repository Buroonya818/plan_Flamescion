import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseUniversityVisualFacts } from './university-visual-parser.mjs'

test('extracts only declared infobox colors and filenames, excluding CSS defaults, navboxes and nested unrelated tables', () => {
  const html = `<script>throw 'never execute'</script><table class="infobox"><tr><th>Location</th><td><table><tr><td style="background:#987654">map</td></tr></table></td></tr><tr><th><a>Colours</a></th><td><style>.legend{background-color:transparent}.nav{background:#f8f9fa}</style><span style="background:#002147">Oxford Blue</span><sup>[1]</sup></td></tr><tr><td><a href="https://en.wikipedia.org/wiki/File:Correct_crest.svg"><img resource="https://en.wikipedia.org/wiki/File:Correct_crest.svg" /></a></td></tr></table><table><tr><th>Colors</th><td style="background:#ff0000">wrong</td></tr></table>`
  assert.deepEqual(parseUniversityVisualFacts(html), { colors: ['#002147'], colorText: 'Oxford Blue', files: ['Correct crest.svg'] })
  assert.deepEqual(parseUniversityVisualFacts('<table><tr><th>Colors</th><td>wrong</td></tr></table>'), { colors: [], colorText: '', files: [] })
  assert.throws(() => parseUniversityVisualFacts('<table class="infobox">'))
  assert.deepEqual(parseUniversityVisualFacts('<table class="infobox"><tr><th>Colors</th><td><table><tr><td style="background:#0000cd">Blue</td><td style="background:#ffff00">Gold</td></tr></table></td></tr></table>').colors, ['#0000cd', '#ffff00'])
})
