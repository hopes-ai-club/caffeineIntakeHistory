# カフェインログの外観デザインガイド

Issue #39のライト／ダーク仕様です。各HTMLでFigmaのレイヤーを含む表示例を比較できます。左がライト、右がダークです。

- [Issue #39](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/39)
- [編集可能な Figma Design](https://www.figma.com/design/E0hMgoEVC6bq9w9vWAq7YU)
- [操作を確認する Figma プロトタイプ](https://www.figma.com/proto/E0hMgoEVC6bq9w9vWAq7YU/%E3%82%AB%E3%83%95%E3%82%A7%E3%82%A4%E3%83%B3%E3%83%AD%E3%82%B0-%C2%B7-Issue-39-%C2%B7-%E3%83%A9%E3%82%A4%E3%83%88%EF%BC%8F%E3%83%80%E3%83%BC%E3%82%AF?node-id=4-1826&p=f&t=nnBt3tJshQutSgx8-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=4%3A1826&show-proto-sidebar=1)

| HTML | 確認する状態 |
| --- | --- |
| [01 今日](01-today.html) | 通常、空、読み込み、上限警告、保存・読み込みエラー |
| [02 履歴](02-history.html) | 期間指定、絞り込み、時刻編集、削除、空、読み込み、エラー |
| [03 統計](03-stats.html) | 各期間、グラフと内訳、空、読み込み、エラー |
| [04 設定](04-settings.html) | 外観メニュー、各モード、入力・保存エラー |
| [05 記録フォーム](05-intake-form.html) | プリセット、手動入力、時刻編集、上限超過の見込み、エラー |
| [06 体内残量](06-residual.html) | カーブ、上限・就寝ガイド、空、読み込み、エラー |

## 外観の操作

- 設定カードの最下段に「外観」を置き、右側の高さ44pxの輪郭付きピルに線画アイコン、現在のモード、開閉矢印を表示する。
- ピルを押すと直下6pxに右端を揃えた幅232pxのメニューが開く。項目は「端末に合わせる／ライト／ダーク」の順で、選択中の項目にはアクセント面とチェックを表示する。
- 選択は即時に反映する。矢印キーで項目を移動し、EnterまたはSpaceで選択する。Escまたはメニュー外の操作で閉じる。
- 「端末に合わせる」は端末の変更に追従する。ライトとダークの明示選択は `caffeine-log:theme` に保存し、端末に合わせるときはキーを削除する。日時・数値入力の `color-scheme` とブラウザの `theme-color` にも反映する。

## 配色

CSSの `--color-<トークン>` は [globals.css](../../../app/globals.css) で定義しています。例えばアクションは `bg-accent text-on-accent`、エラーメッセージは `text-danger`、エラー面は `bg-danger-soft` を使います。通常サイズの文字は4.5:1以上を確認します。ライトのエラー文字 `#B42339` とエラー面 `#FCE8EF` は5.53:1です。 [WCAG 2.1 SC 1.4.3](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)

| トークン | 用途 | ライト | ダーク |
| --- | --- | --- | --- |
| `bg-canvas` | 画面外側 | `#EEE7E0` | `#0E0C0A` |
| `bg-base` | 画面・シート | `#FBF8F4` | `#17130F` |
| `bg-overlay` | シート背面 | `#30251C99` | `#100D0BCC` |
| `surface-card` | カード | `#FFFFFF` | `#221C16` |
| `surface-row` | リスト行・入力面 | `#F5EEE7` | `#1D1813` |
| `surface-selected` | 選択面 | `#E9D9CA` | `#3A2F24` |
| `surface-chip` | チップ | `#F4EBE2` | `#241E17` |
| `surface-menu` | 外観メニュー | `#FFFDF9` | `#30261D` |
| `border-subtle` | カード枠・区切り | `#DCCFC3` | `#3B3128` |
| `border-strong` | 入力欄・ピル輪郭 | `#897769` | `#827367` |
| `text-primary` | 主要表示 | `#2B2118` | `#F4EEE5` |
| `text-secondary` | 補足文 | `#5F5348` | `#AFA296` |
| `text-tertiary` | 日時・単位 | `#6B5E52` | `#9F9183` |
| `text-quaternary` | 軸ラベル・非選択タブ | `#75685C` | `#9B8D80` |
| `accent` / `on-accent` | アクション・通常の数値 / ボタン文字 | `#994A08` / `#FFFFFF` | `#E8913F` / `#17130F` |
| `accent-soft` / `banner-text` | 選択・目安の面 / 目安の文字 | `#FAEADD` / `#6B3708` | `#372619` / `#EBD9C4` |
| `danger` / `on-danger` | エラー・上限超過 / 削除ボタン文字 | `#B42339` / `#FFFFFF` | `#EF886C` / `#17130F` |
| `danger-soft` | エラー・上限超過の面 | `#FCE8EF` | `#3B2620` |
| `sleep` | 就寝時刻・ガイド線 | `#386584` | `#8DB1CE` |
| `chart-track` | 摂取量バーの背景 | `#DDD0C2` | `#493B2E` |
| `chart-marker` | 現在時刻の破線 | `#7D6A59` | `#A19283` |

## プリセットとグラフ

- プリセットは3列。飲み物名が折り返すとタイルの行全体を伸ばし、カフェイン量は各タイルの下部に揃える。
- グラフの上限ラベルは横破線の左端のすぐ上に置く。就寝ラベルは縦線のすぐ上で線の位置に揃え、端では文字をグラフ内に収める。現在時刻のマーカーは表示幅にかかわらず正円にする。
- PWA起動時の既定色はライトの画面背景色。読み込み後、対応ブラウザでは文書の `theme-color` が外観に応じた色を伝える。 [Web App Manifest](https://www.w3.org/TR/appmanifest/#theme_color-member)
