# Pwsh Web IDE（仮）

ブラウザの中で PowerShell 7.6 が動く Web アプリ。
ユーザーコードは訪問者自身のブラウザで実行され、サーバーでは実行されない。

ZEN Study プログラミングコンテスト2026 冬（Webアプリ部門）応募作品。

## 構成

- `frontend/` — React + Vite + TypeScript の UI
- `backend/` — PowerShell 製 API（予定）
- `scripts/fetch-engine.mjs` — 実行エンジン
  [pwsh-engine](https://github.com/m4tu71/pwsh-engine) の取得

## 開発

前提: Node.js 20+

```sh
node scripts/fetch-engine.mjs   # エンジン資産を取得
cd frontend
npm install
npm run dev
```

エンジンの場所は環境変数 `PWSH_ENGINE_DIR` で差し替えられる
（ローカルでビルドした pwsh-engine を使う場合）。
