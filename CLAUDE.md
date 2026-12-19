# 買いたいものリスト — 開発メモ（Claude向け）

iPhoneのホーム画面に追加して使う、買いたいもの・購入済みを管理するWebアプリ（PWA）。
UIはすべて日本語。利用者は1人（オーナー本人）。

## 構成

| 部分 | 場所 | 役割 |
|---|---|---|
| アプリ本体 | このリポジトリ（`main` ブランチ） | GitHub Pagesでそのまま公開。**`main` へのpushが本番反映** |
| データ | Googleスプレッドシート「買いたいものリスト」 | シート「リスト」「購入済み」「集計」 |
| API | スプレッドシートにバインドされたApps Script（`gas/Code.gs` が正本） | ウェブアプリとしてデプロイ。GET/POSTでJSONを返す |

スプレッドシートのID、Apps ScriptのプロジェクトID、デプロイ方法はリポジトリ外の引き継ぎメモにある（公開リポジトリなので書かない）。

## ファイル

- `index.html` … 欲しいものページ（タブ1）
- `bought.html` … 購入済みページ（タブ2、カテゴリ別）
- `app.css` … 共通スタイル（iOSのシステムカラー・寸法）
- `core.js` … 共通部品（`window.WL`）：シート、アクションシート、メニュー、トースト、スワイプ行、検索欄、ナビバー、API通信、接続設定シート
- `sw.js` … Service Worker。network-first（`cache: "no-cache"`）。**ファイルを追加したら `FILES` に足し、`CACHE` のバージョンを上げる**
- `manifest.webmanifest`, `icon-*.png`
- `gas/Code.gs` … Apps Scriptのコード（合言葉はスクリプトプロパティ `TOKEN`、コードには書かない）

## データ形式

シートの列（1行目は見出し）:
- リスト: 優先度（最優先/高/中/低）, カテゴリ, メーカー, 品名, 金額, メモ, サブカテゴリ
- 購入済み: 購入日, カテゴリ, メーカー, 品名, 金額, メモ, サブカテゴリ
- サブカテゴリは既存の列をずらさないよう最後（G列）に置いている

API（`gas/Code.gs`）:
- `GET ?token=…` → `{ok, items:[{pr,cat,sub,maker,name,price,memo}], bought:[{date,cat,sub,maker,name,price,memo}]}`
- `POST`（Content-Type: text/plain）`{token, items?, bought?, appendBought?, appendItems?}`
  - `items` / `bought` は丸ごと書き換え、`append*` は末尾に追加（購入・リストに戻す操作）
- `pr` は 1〜4（最優先〜低）。`date` は `yyyy-MM-dd`

アプリ側のlocalStorageキー: `wl_cfg`（URL・合言葉）, `wl_items`, `wl_bought`, `wl_buyq`, `wl_backq`（未送信キュー）, `wl_ui`, `wl_bui`（表示設定）

## 変更するときの決まり

- **列やAPIを変えるときは、Apps Scriptを先にデプロイしてからアプリをpushする**（逆だと、古いGASが新しい項目を捨ててデータが消える）。
- Apps Scriptの更新は、オーナーのChrome（Claude in Chrome拡張）でエディタを開き、Monacoに `gas/Code.gs` を流し込んで保存 →「デプロイ → デプロイを管理 → 鉛筆 → 新バージョン → デプロイ」。URLは変わらない。
- デザインは Apple Human Interface Guidelines のコンポーネントに合わせる（タブバー、シート、インセットグループのリスト、スワイプアクション、アクションシート、セグメンテッドコントロール、44px以上のタップ領域、システムフォント）。
- ユーザーが入力した文字列は必ず `esc()` してからHTMLに入れる。GAS側は先頭が `= + - @` の文字に `'` を付けて数式化を防ぐ。
- 優先度の目安（各優先度の説明）は `index.html` の `PR` の `d` に書き、「優先度ごとの金額」の見出し横の ？ ボタンからシートで表示する。画面には常時表示しない。
- 「明細をコピー」の形式は1行1件で「メーカー 品名 ¥金額」（カテゴリは含めない、0円は金額を省く）。
- 確認は、ローカルで `python3 -m http.server` → Playwright（Chrome、390×844、`script.google.com` をモック）で一通り操作し、ライト/ダークのスクリーンショットを見る。
- コミットメッセージは日本語。
