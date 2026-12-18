# API設計・契約管理

## 目的

摂取記録アプリなどの連携先へ飲み物マスタを配信する読み取りAPIと、その契約・認証・運用の方針を定義する。

## 決定済み事項

- APIはマスタサービスで提供し、URLにバージョン（`/v1/`）を含める。
- OpenAPI仕様書をAPI契約の正本とし、[`packages/master-contract/`](../../../packages/master-contract/README.md) に配置する。
- 連携先ごとのAPIキーで認証し、Vercelの環境変数（Sensitive）で管理する。
- APIキーの差し替え期間中は新旧2つのキーを受け付ける。
- 摂取記録アプリはBFFからAPIを呼び出し、ブラウザにAPIキーを公開しない。

## 未決定事項

- コード生成ツール、生成物の管理、CIでの契約整合性検証（#52）
- APIの命名、エラー形式、日時形式、キャッシュヘッダー、APIドキュメント公開の要否（#52、#55）
- APIキーの発行・受け渡し・差し替え手順、DB管理・OAuth 2.0への移行条件、利用ログ・レート制限（#53）
- 配信するデータの項目・エンドポイント（#52、#55、#57）

## 詳細設計

関連Issueの決定後に追記する。エンドポイント、リクエスト、レスポンスなどの契約はOpenAPI仕様書で定義する。

## 関連Issue

- [#52 OpenAPIによるAPI契約の運用とAPI規約を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/52)
- [#53 APIキーの運用と将来の移行方針を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/53)
- [#55 マスタの配信・端末キャッシュ・更新検知の方式を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/55)
- [#57 飲み物マスタのデータモデルとIDの方針を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/57)
