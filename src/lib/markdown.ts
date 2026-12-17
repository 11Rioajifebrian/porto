import "server-only";
import { Marked, type Tokens } from "marked";
import { createHighlighter, type Highlighter } from "shiki";
import { slugify } from "./utils";

const LANGS = [
  "ts", "tsx", "js", "jsx", "json", "bash", "shell", "python", "sql", "php", "html", "css",
  "yaml", "dockerfile", "markdown", "dart", "java", "ini",
] as const;

let highlighterPromise: Promise<Highlighter> | null = null;
function getHighlighter() {
  highlighterPromise ??= createHighlighter({ themes: ["vitesse-black"], langs: [...LANGS] });
  return highlighterPromise;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface TocItem { id: string; text: string; depth: number }

/**
 * Markdown → HTML untuk konten dari admin.
 * - HTML mentah di-escape (konten tidak bisa menyisipkan <script>/<iframe>).
 * - Heading diberi id + dikumpulkan untuk table of contents.
 * - Code block di-highlight dengan Shiki di server (tanpa JS di client).
 */
export async function renderMarkdown(source: string) {
  const highlighter = await getHighlighter();
  const toc: TocItem[] = [];
  const used = new Map<string, number>();
  const loaded = new Set(highlighter.getLoadedLanguages());

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      html({ text }) {
        return escapeHtml(text);
      },
      heading(this: { parser: { parseInline: (t: Tokens.Heading["tokens"]) => string } }, { tokens, depth, text }: Tokens.Heading) {
        const plain = text.replace(/<[^>]+>/g, "");
        let id = slugify(plain) || "section";
        const n = used.get(id) ?? 0;
        used.set(id, n + 1);
        if (n) id = `${id}-${n}`;
        if (depth === 2 || depth === 3) toc.push({ id, text: plain, depth });
        const inner = this.parser.parseInline(tokens);
        return `<h${depth} id="${id}"><a class="md-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${inner}</h${depth}>`;
      },
      code({ text, lang }) {
        const language = (lang || "").split(/\s/)[0].toLowerCase();
        const label = language ? `<span class="md-code-lang">${escapeHtml(language)}</span>` : "";
        if (language && loaded.has(language)) {
          return `<figure class="md-code">${label}${highlighter.codeToHtml(text, { lang: language, theme: "vitesse-black" })}</figure>`;
        }
        return `<figure class="md-code">${label}<pre class="shiki"><code>${escapeHtml(text)}</code></pre></figure>`;
      },
      link({ href, title, tokens }) {
        const inner = (this as unknown as { parser: { parseInline: (t: typeof tokens) => string } }).parser.parseInline(tokens);
        const safe = /^(https?:|mailto:|\/|#)/i.test(href) ? href : "#";
        const ext = /^https?:/i.test(safe);
        const t = title ? ` title="${escapeHtml(title)}"` : "";
        return `<a href="${escapeHtml(safe)}"${t}${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${inner}</a>`;
      },
      image({ href, title, text }) {
        const safe = /^(https?:|\/)/i.test(href) ? href : "";
        if (!safe) return "";
        const cap = title ? `<span class="md-caption">${escapeHtml(title)}</span>` : "";
        return `<span class="md-figure"><img src="${escapeHtml(safe)}" alt="${escapeHtml(text)}" loading="lazy" />${cap}</span>`;
      },
    },
  });

  const html = await marked.parse(source ?? "");
  return { html, toc };
}
