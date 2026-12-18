# マスタ管理機能・業務フロー設計

## 目的

運営者が管理画面から公式の飲み物マスタを管理できるようにする。

## 決定済み事項

- 運営者は5人程度を想定する。
- 管理対象は飲み物、カテゴリ、容量・サイズのバリエーション、ブランド、出典とする。
- #68 の業務範囲としてログインとCRUD（登録・参照・更新・削除）が挙げられている。

## 未決定事項

- 運営者の権限、承認フロー、変更履歴、同時編集時の扱い（#51）
- CRUDの具体的な操作、画面一覧、入力項目、入力検証、削除・廃止の扱い（#51、#57、#58、#68）

## 詳細設計

関連Issueの決定後に追記する。

## 関連Issue

- [#51 運営業務フローを決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/51)
- [#57 飲み物マスタのデータモデルとIDの方針を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/57)
- [#58 マスタ変更と既存の摂取記録との整合ルールを決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/58)
- [#68 マスタ管理システムの設計書を作成する](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/68)
