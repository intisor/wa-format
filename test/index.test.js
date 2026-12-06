import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { format, strip, lineCount } from '../src/index.js';

const cases = [
  // [markdown, whatsapp]
  ['**bold**', '*bold*'],
  ['__bold__', '*bold*'],
  ['***both***', '*_both_*'],
  ['~~gone~~', '~gone~'],
  ['### Heading', '*Heading*'],
  ['## Heading ##', '*Heading*'],
  ['* one\n* two', '• one\n• two'],
  ['- one\n- two', '• one\n• two'],
  ['1) first', '1. first'],
  ['[Docs](https://example.com)', 'Docs (https://example.com)'],
  ['[https://example.com](https://example.com)', 'https://example.com'],
  ['![alt](https://example.com/a.png)', 'https://example.com/a.png'],
  ['---', '───────────────'],
  ['```markdown\nhello\n```', 'hello'],
  ['a\n\n\n\nb', 'a\n\nb'],
  ['plain text', 'plain text'],
];

describe('format', () => {
  for (const [input, expected] of cases) {
    it(`formats ${JSON.stringify(input)}`, () => {
      assert.equal(format(input), expected);
    });
  }

  it('handles the empty and non-string cases', () => {
    assert.equal(format(''), '');
    assert.equal(format(null), '');
    assert.equal(format(undefined), '');
    assert.equal(format(42), '');
  });

  it('keeps bullet markers out of the bold parser', () => {
    assert.equal(format('* **important** point'), '• *important* point');
  });

  it('leaves an intraword underscore alone', () => {
    assert.equal(format('snake_case_name'), 'snake_case_name');
  });

  it('does not double-convert bold that is already WhatsApp bold', () => {
    assert.equal(format('*already*'), '*already*');
  });

  it('normalises CRLF and trims', () => {
    assert.equal(format('  **x**  \r\n'), '*x*');
  });

  it('is idempotent on its own output', () => {
    const once = format('### Title\n\n**bold** and [link](https://a.dev)');
    assert.equal(format(once), once);
  });
});

describe('strip', () => {
  it('removes every marker', () => {
    assert.equal(strip('## Hi\n\n**bold** and `code` [a](https://a.dev)'), 'Hi\n\nbold and code a (https://a.dev)');
  });

  it('keeps bullet text but drops the marker', () => {
    assert.equal(strip('* one\n* two'), 'one\ntwo');
  });

  it('handles empty input', () => {
    assert.equal(strip(''), '');
  });
});

describe('lineCount', () => {
  it('counts formatted lines', () => {
    assert.equal(lineCount('a\nb'), 2);
    assert.equal(lineCount(''), 0);
  });
});
