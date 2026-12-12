// A tiny HTML template helper: values are escaped unless they are already-built HTML.
// It keeps the pages as plain TypeScript strings with no framework and no client JavaScript.

const SAFE = Symbol("safe-html");

export type Html = { [SAFE]: true; value: string };

export const raw = (value: string): Html => ({ [SAFE]: true, value });

export function escape(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

type Part = Html | string | number | false | null | undefined | Part[];

function render(part: Part): string {
  if (part === false || part === null || part === undefined) return "";
  if (Array.isArray(part)) return part.map(render).join("");
  if (typeof part === "object") return part.value;
  return escape(String(part));
}

/** html`<p>${text}</p>`: interpolated strings are escaped; Html values and arrays of them are not. */
export function html(strings: TemplateStringsArray, ...parts: Part[]): Html {
  let out = strings[0] ?? "";
  parts.forEach((part, i) => {
    out += render(part) + (strings[i + 1] ?? "");
  });
  return raw(out);
}
