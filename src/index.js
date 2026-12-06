/**
 * wa-format — convert model/editor Markdown into the tiny dialect WhatsApp renders.
 *
 * WhatsApp supports exactly four inline styles:
 *   *bold*   _italic_   ~strike~   ```mono```
 * and does NOT support:
 *   **bold**            -> renders as literal asterisks
 *   # Headers           -> renders as a literal hash
 *   [label](url)        -> renders as raw markdown, link is not clickable
 *   * item              -> collides with the bold parser
 *
 * Every function here is pure: string in, string out, no clock, no network.
 */

/** Lines of markdown horizontal rules become a thin box-drawing divider. */
const RULE = '───────────────';

/**
 * @param {string} text markdown from an LLM, CMS or editor
 * @returns {string} WhatsApp-safe text
 */
export function format(text) {
  if (!text || typeof text !== 'string') return '';

  let out = text.replace(/\r\n?/g, '\n');

  // 1. Unwrap a code fence the model put around the whole message.
  out = out.replace(/^```(?:markdown|md|text)?\s*\n?([\s\S]*?)\n?```$/i, '$1');

  // 2. Bullets before bold, or the leading "* " would be eaten as emphasis.
  out = out.replace(/^[ \t]*[-*+][ \t]+/gm, '• ');

  // 3. Ordered lists keep their numbers; just normalise the bracket style.
  out = out.replace(/^[ \t]*\d+[.)][ \t]+/gm, (match) => match.trim().replace(/\)$/, '.') + ' ');

  // 4. Headers -> bold line. Blank line before, so it does not glue to a paragraph.
  out = out.replace(/^#{1,6}[ \t]+(.+?)[ \t]*#*$/gm, '*$1*');

  // 5. Images first: WhatsApp shows the URL, never the alt text, and the link
  //    rule below would otherwise mangle "![alt](url)" into "!alt (url)".
  out = out.replace(/!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g, '$2');

  // 6. Links: bare URL when the label is the URL, otherwise "label (url)".
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_match, label, url) => {
    const l = label.trim();
    const u = url.trim();
    if (l.toLowerCase() === u.toLowerCase() || u.includes(l)) return u;
    return `${l} (${u})`;
  });

  // 7. Inline code -> backticks are fine, but strip the markdown-flavoured ones.
  out = out.replace(/`([^`\n]+)`/g, '`$1`');

  // 8. Bold-italic first, so the bold rule cannot half-eat it.
  out = out.replace(/\*\*\*([^*\n]+)\*\*\*/g, '*_$1_*');
  out = out.replace(/___([^_\n]+)___/g, '*_$1_*');

  // 9. Bold, italic, strike.
  out = out.replace(/\*\*([^*\n]+)\*\*/g, '*$1*');
  out = out.replace(/__([^_\n]+)__/g, '*$1*');
  out = out.replace(/(^|[^\w])_([^_\n]+)_(?![\w])/g, '$1_$2_');
  out = out.replace(/~~([^~\n]+)~~/g, '~$1~');

  // 10. Horizontal rules.
  out = out.replace(/^[ \t]*[-*_]{3,}[ \t]*$/gm, RULE);

  // 11. Collapse runs of blank lines and trailing spaces.
  out = out.replace(/^[ \t]+$/gm, '');
  out = out.replace(/\n{3,}/g, '\n\n');

  return out.trim();
}

/**
 * Strip every markdown marker. Use it for notification previews, SMS fallbacks
 * and anywhere the target renders no styling at all.
 *
 * @param {string} text
 * @returns {string}
 */
export function strip(text) {
  if (!text || typeof text !== 'string') return '';
  let out = text.replace(/\r\n?/g, '\n');
  out = out.replace(/```[a-z]*\n?/gi, '');
  out = out.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)');
  out = out.replace(/^[ \t]*[-*+][ \t]+/gm, '');
  out = out.replace(/^#{1,6}[ \t]+/gm, '');
  out = out.replace(/(\*\*\*|___|\*\*|__|~~|`)/g, '');
  out = out.replace(/^[ \t]*[-*_]{3,}[ \t]*$/gm, '');
  out = out.replace(/[ \t]+$/gm, '');
  out = out.replace(/\n{3,}/g, '\n\n');
  return out.trim();
}

/** Approximate rendered line count, for choosing previews. */
export function lineCount(text) {
  if (!text) return 0;
  return format(text).split('\n').length;
}

export default format;
