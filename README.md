# wa-format

<p>
  <a href="https://github.com/intisor/wa-format/actions/workflows/test.yml"><img alt="tests" src="https://github.com/intisor/wa-format/actions/workflows/test.yml/badge.svg"></a>
  <img alt="platform" src="https://img.shields.io/badge/JavaScript-ESM-f7df1e?style=flat-square&labelColor=111">
  <img alt="dependencies" src="https://img.shields.io/badge/dependencies-0-2ea44f?style=flat-square">
  <img alt="tests" src="https://img.shields.io/badge/tests-26_passing-2ea44f?style=flat-square">
  <img alt="license" src="https://img.shields.io/badge/license-MIT-blue?style=flat-square">
</p>

**Markdown → WhatsApp, deterministically.** Zero dependencies, pure functions, 2 KB.

> Agents and editors: [`llms.txt`](llms.txt) is the machine-readable spec — exact
> signatures, invariants, and the traps that break naive implementations.

WhatsApp renders exactly four inline styles: `*bold*`, `_italic_`, `~strike~`, ` ```mono``` `.
Everything else in LLM output — `**bold**`, `# headers`, `[links](url)` — comes out as
literal asterisks and hashes. This fixes it.

```bash
npm i wa-format
```

```js
import { format, strip } from 'wa-format';

format('### Order ready\n\n**Ade** picked up *3 shirts* on ~~Monday~~.');
// *Order ready*
//
// *Ade* picked up *3 shirts* on ~Monday~.

format('See [the invoice](https://shop.example/i/93)');
// See the invoice (https://shop.example/i/93)

strip('## Hi **there**');   // 'Hi there'
```

## What it handles

| Markdown | Becomes | Why |
| :--- | :--- | :--- |
| `**bold**`, `__bold__` | `*bold*` | WhatsApp bold is single-asterisk |
| `***both***` | `*_both_*` | bold-italic runs before bold, or bold eats it |
| `~x~` | `~x~` | unchanged |
| `### Heading` | `*Heading*` | WhatsApp has no headings |
| `* item`, `- item` | `• item` | a leading `* ` collides with bold |
| `1)` | `1.` | consistent numbered lists |
| `[label](url)` | `label (url)` | WhatsApp does not make links clickable |
| `![](url)` | `url` | alt text is never shown |
| `---` | `───────────────` | rules are just text |
| ```` ```markdown … ``` ```` | contents | a model often wraps the whole reply |
| `\n\n\n` | `\n\n` | WhatsApp collapses them anyway |

Also exported:

- `strip(text)` — remove every marker for SMS, push previews, log lines.
- `lineCount(text)` — rendered line count, for choosing a preview length.

## Guarantees

- **Pure.** No clock, no network, no randomness. Same input, same output.
- **Idempotent.** `format(format(x)) === format(x)`.
- **Intraword-safe.** `snake_case_name` is not turned into italics.
- **Zero deps.** Node ≥ 18, browsers, Deno, Bun, edge runtimes.

## Test

```bash
npm test    # node --test, 20+ assertions, no install step
```

## License

MIT © 2026 Abdulawwal Intisor

---

<sub>Built by **[INTItech.dev](https://intitech.dev)** — Intisor Abdulawwal</sub>
