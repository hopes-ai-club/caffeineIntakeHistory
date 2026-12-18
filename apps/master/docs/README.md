# 飲み物マスタサービス システム設計書

## 目的

運営者（5人程度）が、コードの修正・再デプロイなしで飲み物マスタを管理できるようにする。

本ディレクトリでは、[#48](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/48) とそのサブIssueで決めたシステム設計の詳細を管理する。要件・仕様・開発方針の正本は [CLAUDE.md](../../../CLAUDE.md) とする。

## 決定済み事項

- 管理対象は飲み物、カテゴリ、容量・サイズのバリエーション、ブランド、出典とする。
- マスタサービスは Next.js（App Router）・TypeScript で構築し、摂取記録アプリとは別の Vercel プロジェクトで運用する。
- 管理画面と読み取り用の `/v1/` API をマスタサービスにまとめ、Supabase（Postgres）を利用する。
- 摂取記録・設定は端末内の localStorage に保持する。
- ユーザー独自マスタは将来の拡張を考慮する。今回の実装対象は公式マスタとする。
- 設定の初期値、「最後の1杯」の仮設定、警告文言のマスタ化は対象外とする。

## 未決定事項

各設計書に記載する関連Issueで検討する。決定後は対応する設計書と、[#48](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/48)・[CLAUDE.md](../../../CLAUDE.md)・[TODO.md](../../../TODO.md) の整合性を確認する。

## 詳細設計

### システム構成

```text
apps/intake（Vercel）
  ├─ ブラウザ（摂取記録・設定: localStorage）
  └─ BFF ── APIキー付き ──> apps/master /v1/

apps/master（Vercel）
  ├─ 管理画面（運営者用、Supabase Auth）
  ├─ /v1/ 読み取りAPI
  └─ DBアクセス ──> Supabase（Postgres）

packages/master-contract
  └─ OpenAPI契約を両アプリで共有
```

### 設計書一覧

| 設計書 | 内容 | 関連Issue |
|---|---|---|
| [マスタ管理機能・業務フロー設計](administration.md) | CRUD、画面、権限、承認、変更履歴、同時編集 | #51、#68 |
| [認証・アカウント管理設計](authentication.md) | ログイン、招待、MFA、アカウント管理 | #50 |
| [DB・データモデル設計](database.md) | データモデル、ID、ORM、DB接続、マイグレーション、RLS | #49、#57 |
| [API設計・契約管理](api.md) | API規約、OpenAPI、APIキー管理 | #52、#53 |
| [摂取記録アプリとの連携設計](integration.md) | 配信、キャッシュ、オフライン、既存データとの整合性・移行 | #55、#56、#58 |
| [インフラ・環境・運用設計](infrastructure.md) | Vercel、Supabase、環境共有対策、バックアップ | #54 |

UIデザインやプロトタイプは `apps/master/design/`、API契約の正本となるOpenAPI仕様書は [`packages/master-contract/`](../../../packages/master-contract/README.md) に配置する。

### 設計書の追加方法

新しい設計書を追加するときは、[システム設計書テンプレート](templates/system-design.md) を `apps/master/docs/` または対応する設計書のサブディレクトリにコピーし、対象の設計に合わせて記入する。追加後は配置先の `README.md` の設計書一覧にファイルへのリンク、内容、関連Issueを追記する。

### 設計書の分割方法

設計内容が増え、独立した設計対象や責務ごとに管理した方が理解・更新しやすくなった場合は、1つの設計書を同名のディレクトリに分割する。

例えば、`administration.md` をマスタ管理機能や業務フローの内容別に分割する場合は、次の構成を想定する。

```text
apps/master/docs/
├── README.md
├── administration/
│   ├── README.md        # マスタ管理機能・業務フローの概要・目次
│   ├── crud.md          # CRUD機能設計
│   ├── authorization.md # 権限設計
│   ├── workflow.md      # 承認・公開フロー設計
│   ├── audit.md         # 変更履歴設計
│   └── concurrency.md   # 同時編集設計
├── authentication.md
├── database.md
├── api.md
├── integration.md
├── infrastructure.md
└── templates/
    └── system-design.md
```

分割する際は次の方針に従う。

- 分割後のディレクトリの `README.md` に、設計対象の概要と各設計書へのリンクを記載する。
- 個別の設計書は共通テンプレートから作成し、対象とする設計内容と関連Issueを記載する。
- 元の設計書の具体的な内容は対応する個別ファイルへ移し、概要から参照できるようにする。
- 設計内容の重複を避け、関連する設計書へのリンクで参照関係を示す。
- 上位の設計書一覧のリンクを新しいディレクトリの `README.md` に更新し、既存の参照先や相対リンクも確認する。

上記は分割後の構成例であり、実際のファイル分割は各設計の詳細が増えた段階で行う。

## 関連Issue

- [#48 飲み物マスタサービスの技術構成と検討項目](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/48)
- [#68 マスタ管理システムの設計書を作成する](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/68)
