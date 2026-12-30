// An HTML attribute starts after whitespace. A word boundary also matches the
// suffix of data-website-id, which nginx's analytics injection adds to the page.
export const htmlIds = html => [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
export const sectionIds = html => [...html.matchAll(/<section\b[^>]*\sid="([^"]+)"/g)].map(match => match[1]);

// Text directly inside these elements never belongs there, so a page builder put it there.
const CONTAINERS = new Set(['','html','head','body','main','ul','ol','dl','table','thead','tbody','tfoot','tr','colgroup','select','svg','g','defs']);
const VOID = new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr']);
export const strayText = html => {
  const stack = [], found = [];
  for (const [token] of html.matchAll(/<!--[\s\S]*?-->|<!doctype[^>]*>|<(script|style|title|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>|<(?:"[^"]*"|'[^']*'|[^'">])+>|[^<]+/gi)) {
    if (!token.startsWith('<')) { if (token.trim() && CONTAINERS.has(stack.at(-1) || '')) found.push(`${stack.at(-1) || 'page'}: ${token.trim().slice(0, 60)}`); continue; }
    const [, closing, name] = token.match(/^<(\/?)([a-z][\w:-]*)/i) || [];
    if (!name || /^<(?:script|style|title|textarea)\b/i.test(token)) continue;
    const tag = name.toLowerCase();
    if (closing) { const at = stack.lastIndexOf(tag); if (at >= 0) stack.length = at; }
    else if (!VOID.has(tag) && !token.endsWith('/>')) stack.push(tag);
  }
  return found;
};
