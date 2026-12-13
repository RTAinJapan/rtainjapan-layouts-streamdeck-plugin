# RTA in Japan NodeCG レイアウト Stream Deck plugin

- NodeCGの `rtainjapan-layouts` を Stream Deck から操作するためのプラグイン

## しくみ

- NodeCGの `socket.io` に接続し、`message` で `startTimer` / `stopTimer`などのメッセージを送信
- NodeCGのレプリカントを購読し、走者名・状態をキーに表示
- NodeCG再起動などに備えて「再同期」アクションを用意
- すべてのアクションは1つの共有NodeCGクライアント（`src/nodecg/client.ts`）を介して動作

## アクション

| アクション                   | 動作                                     | 設定               |
| ---------------------------- | ---------------------------------------- | ------------------ |
| タイマー開始                 | `startTimer`                             | —                  |
| タイマー停止                 | `stopTimer`                              | —                  |
| ファンアート 表示開始        | `startTweetQueue`                        | —                  |
| ファンアート 表示停止        | `stopTweetQueue`                         | —                  |
| シーン切替                   | `scene:switch(target)`                   | 切替先             |
| 走者 完走                    | `completeRunner {index, forfeit: false}` | 走者 index         |
| 走者 リタイア                | `completeRunner {index, forfeit: true}`  | 走者 index         |
| 走者 再開                    | `resumeRunner(index)`                    | 走者 index         |
| 走者名表示                   | 表示のみ（押下で操作なし）               | 走者 index         |
| 再同期                       | レプリカント再取得                       | —                  |
| メッセージ送信（上級者向け） | 任意の `messageName` + JSON content      | メッセージ名・内容 |

### シーン切替

ダッシュボードの「シーン切替」パネルのボタンと同じ動作で、OBS のシーン切替と WING のフェーダー（音量）操作をまとめて行う。実際の処理は本体の extension（`src/extension/scene-switch.ts`）が行い、プラグインは切替先を送るだけ。

- 切替先: セットアップ / A卓開始 / B卓開始 / カメラA卓 / カメラB卓
- キーの表示は `scene-switch` レプリカントに連動する
  - 最後に切り替えた切替先のキー: 切替中は進行状況（音を下げ中 / トランジション中 / 音を戻し中）、終わると「現在」、警告ありは「現在 (要確認)」、中止したときは「切替失敗」
  - それ以外のキー: 「待機」
- ダッシュボードと違ってロックはないので、キーの配置に注意すること

### 接続設定

プラグイン全体（Global Settings）で共有。

- NodeCG URL(既定値: `http://localhost:9090`)
- Bundle 名 (既定値: `rtainjapan-layouts`)
- 認証キー (既定値: なし)
  - nodecgのconfigで、loginを有効にする場合に使用

## NodeCG 連携の契約

- プラグインが利用するレプリカントは本体側と合わせる必要があるため、本体側が変わった場合は、`src/nodecg/replicants.ts` のローカル型と各アクションを対応させること。

- 送信メッセージ: `startTimer` / `stopTimer` /
  `completeRunner { index, forfeit }` / `resumeRunner(index)` /
  `startTweetQueue` / `stopTweetQueue` /
  `scene:switch`（`"setup" | "deckA" | "deckB" | "cameraA" | "cameraB"`）
- 購読レプリカント:
  - `timer`（`raw` / `formatted` / `timerState` / `results[]`）
  - `current-run`（`runners[].name`）
  - `tweet-queue-playing`（boolean）
  - `scene-switch`（`running` / `phase` / `target` / `error` / `warnings`）
- バンドル名: `rtainjapan-layouts`（Global Settings で変更可）

## 開発

```sh
npm install
npm run test:types   # 型チェック
npm run build        # jp.rtainjapan.layouts.sdPlugin/bin/plugin.cjs を生成
npm run watch        # 変更監視ビルド
```

Stream Deck で読み込むには、[Stream Deck CLI](https://docs.elgato.com/streamdeck/cli/intro) で `jp.rtainjapan.layouts.sdPlugin` をリンクするか、`*.streamDeckPlugin` としてパッケージすること。

```sh
npx @elgato/cli link jp.rtainjapan.layouts.sdPlugin
npx @elgato/cli restart jp.rtainjapan.layouts
```

## リリース

`main` などのコミットに semver のタグ（`v1.2.3` 形式）を付けると、GitHub Actions（`.github/workflows/release.yml`）がビルドし、`jp.rtainjapan.layouts-v1.2.3.streamDeckPlugin` を GitHub Release に添付する。

- git から: タグを push する

  ```sh
  git tag v1.2.3
  git push origin v1.2.3
  ```

- GitHub の画面から: Actions → Release → Run workflow で、ブランチとバージョン（例: `1.2.3`）を入力して実行する。そのブランチの最新コミットにタグが作られ、リリースされる

- manifest の `Version` はタグから `1.2.3.0` の形で書き込まれる（リポジトリの manifest は書き換えない）
- `1.3.0-beta.1` のようなプレリリース版は、GitHub でもプレリリースとして作られる
- 手元でパッケージを作るには `npm run build && npm run pack`（`dist/` に出力）

## 補足

- プロパティインスペクターは `sdpi-components`（CDN）を利用しているため、<br>完全なオフライン運用が必要な場合はライブラリを同梱（vendoring）すること。
