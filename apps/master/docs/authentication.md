# 認証・アカウント管理設計

## 目的

運営者が管理画面へ安全にログインできるようにし、運営者アカウントの管理方法を定義する。

## 決定済み事項

- 運営者の認証には Supabase Auth を利用する。
- パスワードを使わないログイン方式を採用する。

## 未決定事項

- 具体的なログイン方式、招待制の要否、多要素認証（MFA）の要否（#50）
- 運営者アカウントの追加・削除手順（#50）
- ログイン後の管理機能へのアクセス権限（#51）

## 詳細設計

関連Issueの決定後に追記する。

## 関連Issue

- [#50 運営者のログイン方式とアカウント管理方法を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/50)
- [#51 運営業務フローを決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/51)
