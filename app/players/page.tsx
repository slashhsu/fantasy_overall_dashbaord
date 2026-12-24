import type { Metadata } from "next";
import { PlayerCard, PublicFooter, PublicHeader } from "@/components/public-players";
import { getPlayerArticles } from "@/lib/player-content";
import { SITE_URL, publicRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "球員研究｜Fantasy Basketball Desk",
  description: "三天一位 NBA 球員研究：打法、數據、合約與 Slash 的觀賽判斷。",
  alternates: { canonical: `${SITE_URL}/players` },
  robots: publicRobots(),
};

export default async function PlayersPage() {
  const articles = await getPlayerArticles();
  return (
    <main className="public-home" lang="zh-Hant">
      <PublicHeader />
      <div className="workspace-shell public-content">
        <section className="player-index">
          <p className="eyebrow">Player research</p>
          <h1>球員研究</h1>
          <p className="public-lead">三天一位球員：看打法、查數據、拆合約，再加上我自己的觀賽判斷。</p>
          <div className="player-card-grid">
            {articles.map((article) => (
              <PlayerCard key={article.slug} article={article} />
            ))}
          </div>
          {articles.length === 0 ? <p className="public-note">第一篇研究準備中。</p> : null}
        </section>
        <PublicFooter />
      </div>
    </main>
  );
}
