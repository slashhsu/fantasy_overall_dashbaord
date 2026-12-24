import { describe, expect, it } from "vitest";
import { draftsVisible, parsePlayerArticle } from "@/lib/player-content";
import { renderMarkdown } from "@/lib/markdown";

const valid = `---
${JSON.stringify({
  slug: "test-player",
  player: "Test Player",
  team: "Test Team",
  position: "C",
  title: "標題",
  summary: "摘要",
  publishedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "draft",
  asOf: "2026-12-20",
  tags: [],
  stats: [],
  contract: { seasonSalary: "", years: "", options: "" },
  sources: [{ label: "來源", url: "https://example.com", retrievedAt: "2026-12-21" }],
})}
---

## 主軸

正文
`;

describe("player content", () => {
  it("parses a valid article", () => {
    const article = parsePlayerArticle(valid);
    expect(article.slug).toBe("test-player");
    expect(article.body).toContain("正文");
  });

  it("rejects missing required fields and empty sources", () => {
    expect(() => parsePlayerArticle(valid.replace('"title":"標題",', ""))).toThrow(/title/);
    expect(() => parsePlayerArticle(valid.replace(/"sources":\[.*\]/, '"sources":[]'))).toThrow(/sources/);
  });

  it("shows drafts only in development or preview", () => {
    expect(draftsVisible({ NODE_ENV: "development" } as NodeJS.ProcessEnv)).toBe(true);
    expect(draftsVisible({ NODE_ENV: "production", VERCEL_ENV: "preview" } as NodeJS.ProcessEnv)).toBe(true);
    expect(draftsVisible({ NODE_ENV: "production", VERCEL_ENV: "production" } as NodeJS.ProcessEnv)).toBe(false);
  });
});

describe("markdown renderer", () => {
  it("escapes raw HTML and scripts", () => {
    const html = renderMarkdown('## 標題\n\n<script>alert(1)</script> 與 **重點**');
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
    expect(html).toContain("<strong>重點</strong>");
  });

  it("only links https URLs", () => {
    expect(renderMarkdown("[x](javascript:alert(1))")).not.toContain("<a ");
    expect(renderMarkdown("[來源](https://example.com)")).toContain('href="https://example.com"');
  });
});
