"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="zh-Hant-MY">
      <body style={{ margin: 0, background: "#F2EADB", color: "#1D1B18", fontFamily: "sans-serif", textAlign: "center", padding: "48px 16px" }}>
        <h1 style={{ fontFamily: "serif" }}>系統打了個盹</h1>
        <p>網站暫時出了問題，你的次數沒有被扣。等一下再試。</p>
        <button type="button" onClick={reset} style={{ minHeight: 48, padding: "0 32px", background: "#A8271D", color: "#FBF7EF", border: 0, fontSize: 18 }}>再試一次</button>
      </body>
    </html>
  );
}
