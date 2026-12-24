/**
 * Minimal Markdown renderer for player research articles.
 * All raw HTML is escaped first; only headings, paragraphs, lists,
 * bold text and https links are produced, so content files can never
 * inject markup or scripts into a page.
 */
function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function inline(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noreferrer">$1</a>');
}

export function renderMarkdown(markdown: string): string {
  const html: string[] = [];
  let list: string[] = [];
  const flushList = () => {
    if (list.length) html.push(`<ul>${list.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>`);
    list = [];
  };
  for (const block of markdown.split(/\n{2,}/)) {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((line) => line.startsWith("- "))) {
      list.push(...lines.map((line) => line.slice(2)));
      continue;
    }
    flushList();
    for (const line of lines) {
      if (line.startsWith("### ")) html.push(`<h3>${inline(line.slice(4))}</h3>`);
      else if (line.startsWith("## ")) html.push(`<h2>${inline(line.slice(3))}</h2>`);
      else if (line.startsWith("> ")) html.push(`<blockquote>${inline(line.slice(2))}</blockquote>`);
      else html.push(`<p>${inline(line)}</p>`);
    }
  }
  flushList();
  return html.join("\n");
}
