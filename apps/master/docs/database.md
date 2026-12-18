# DB・データモデル設計

## 目的

公式の飲み物マスタを永続化するデータモデルとDBアクセス方式を定義する。

## 決定済み事項

- DBには Supabase（Postgres）を利用する。
- DBアクセスはマスタサービスが担う。
- 管理対象は飲み物、カテゴリ、容量・サイズのバリエーション、ブランド、出典とする。
- 将来のユーザー独自マスタとのマージを考慮して設計する。

## 未決定事項

- ORM・クエリ手段、マイグレーション管理、接続プール・接続方式、自動REST API・RLSの適用範囲（#49）
- データモデル、エンティティ間の関係、IDの採番・再利用規則（#57）
- サイズ、ブランド、カフェイン量、出典・確認日、カテゴリの持ち方（#57）
- 業務フローに必要な公開状態、更新者、変更履歴、バージョン等の列（#51）
- 摂取記録に保持するIDとカフェイン量の関係（#57、#58）

## 詳細設計

ER図、テーブル定義、制約、DBアクセス方式等は関連Issueの決定後に追記する。

## 関連Issue

- [#49 ORM・マイグレーション・DB接続方式を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/49)
- [#51 運営業務フローを決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/51)
- [#57 飲み物マスタのデータモデルとIDの方針を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/57)
- [#58 マスタ変更と既存の摂取記録との整合ルールを決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/58)
