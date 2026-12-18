# インフラ・環境・運用設計

## 目的

マスタサービスの実行環境、環境共有に伴うリスク対策、保守・復元手順を定義する。

## 決定済み事項

- Vercelは摂取記録アプリとマスタサービスで別プロジェクトとする。
- 開発・プレビュー・本番で1つの Supabase プロジェクトを共有する方針とする。
- APIキーはVercelの環境変数（Sensitive）で管理する。

## 未決定事項

- 開発・プレビュー環境からの本番データの誤変更を防ぐ対策（#54）
- 環境ごとのAPIキー・環境変数・DB接続権限の管理（#49、#53、#54）
- バックアップの取得範囲・復元手順、Supabaseプロジェクト分割の見直し条件（#54）

## 詳細設計

関連Issueの決定後に追記する。

## 関連Issue

- [#49 ORM・マイグレーション・DB接続方式を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/49)
- [#53 APIキーの運用と将来の移行方針を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/53)
- [#54 Supabaseプロジェクトの環境共有によるリスク対策を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/54)
