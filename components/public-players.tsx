import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import type { PlayerArticle } from "@/lib/player-content";
import { renderMarkdown } from "@/lib/markdown";

export function PublicHeader() {
  return (
    <header className="public-header">
      <Link href="/" className="public-brand">
        <Trophy size={24} aria-hidden="true" />
        Fantasy Basketball Desk
      </Link>
      <nav className="public-nav" aria-label="公開頁面">
        <Link href="/players">球員研究</Link>
        <Link href="/login" className="public-login" rel="nofollow">
          登入工作區 <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </nav>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="public-footer">
      <p>球員研究 · Slash Hsu</p>
      <p>
        <a href="https://www.threads.net/@hanlinghsu100" rel="noreferrer">Threads</a>
        {" · "}
        <a href="https://www.instagram.com/hanlinghsu100" rel="noreferrer">Instagram</a>
      </p>
    </footer>
  );
}

export function PlayerCard({ article }: { article: PlayerArticle }) {
  return (
    <article className="player-card">
      <p className="eyebrow">
        {article.player} · {article.team} · {article.position}
        {article.status === "draft" ? " · 草稿預覽" : ""}
      </p>
      <h3>
        <Link href={`/players/${article.slug}`}>{article.title}</Link>
      </h3>
      <p>{article.summary}</p>
      <p className="player-card-meta">數據截至 {article.asOf}</p>
    </article>
  );
}

const fmt = (value: number | null) => (value === null ? "—" : String(value));

export function PlayerArticleView({ article }: { article: PlayerArticle }) {
  return (
    <main className="public-home" lang="zh-Hant">
      <PublicHeader />
      <div className="workspace-shell public-content">
        <article className="player-article">
          <p className="eyebrow">
            球員研究 · {article.player} · {article.team} · {article.position}
            {article.status === "draft" ? " · 草稿預覽，未正式發佈" : ""}
          </p>
          <h1>{article.title}</h1>
          <p className="public-lead">{article.summary}</p>
          <p className="player-card-meta">
            Slash Hsu · 數據截至 {article.asOf} · 更新於 {article.updatedAt}
          </p>

          <div className="player-stats-wrap">
            <table className="player-stats">
              <caption>場均數據（— 表示來源未提供，不以零代替）</caption>
              <thead>
                <tr>
                  <th>期間</th><th>場次</th><th>分鐘</th><th>PTS</th><th>REB</th><th>AST</th>
                  <th>FG%</th><th>3P%</th><th>FT%</th><th>TS%</th>
                </tr>
              </thead>
              <tbody>
                {article.stats.map((line) => (
                  <tr key={line.period}>
                    <th scope="row">{line.period}</th>
                    <td>{fmt(line.gp)}</td><td>{fmt(line.mpg)}</td><td>{fmt(line.pts)}</td>
                    <td>{fmt(line.reb)}</td><td>{fmt(line.ast)}</td><td>{fmt(line.fgPct)}</td>
                    <td>{fmt(line.tpPct)}</td><td>{fmt(line.ftPct)}</td><td>{fmt(line.tsPct)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <section className="player-contract" aria-label="合約重點">
            <h2>合約重點</h2>
            <ul>
              <li>{article.contract.seasonSalary}</li>
              <li>{article.contract.years}</li>
              <li>{article.contract.options}</li>
            </ul>
          </section>

          <div
            className="player-body"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(article.body) }}
          />

          <section className="player-sources" aria-label="來源">
            <h2>來源</h2>
            <ul>
              {article.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} rel="noreferrer">{source.label}</a>
                  （查核於 {source.retrievedAt}）
                </li>
              ))}
            </ul>
          </section>
        </article>
        <PublicFooter />
      </div>
    </main>
  );
}
