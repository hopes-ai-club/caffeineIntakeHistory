# 摂取記録アプリとの連携設計

## 目的

摂取記録アプリへの公式マスタの配信方法、オフライン時の動作、既存の摂取記録との整合性を定義する。

## 決定済み事項

- 摂取記録アプリのBFFがマスタサービスの `/v1/` API を呼び出す。
- 摂取記録と設定は引き続き端末の localStorage に保存し、サーバーへ送信しない。
- PWAのオフライン動作を維持する。
- ユーザー独自マスタは将来 localStorage に保存し、表示時に公式マスタとマージする方針を考慮する。

## 未決定事項

- マスタの取得タイミング、キャッシュ先、更新検知、取得失敗・オフライン時の挙動、廃止データの配信方針（#55）
- 摂取記録アプリ内のマスタ窓口、非同期処理、集計ロジックへの連携、既存の `data/presets.ts` の扱い（#56）
- マスタ変更・廃止時の過去記録の表示・集計、同名マスタの扱い、既存localStorageとの互換性・移行（#58）

## 詳細設計

関連Issueの決定後に追記する。

## 関連Issue

- [#55 マスタの配信・端末キャッシュ・更新検知の方式を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/55)
- [#56 摂取記録アプリ内のマスタ窓口を決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/56)
- [#58 マスタ変更と既存の摂取記録との整合ルールを決める](https://github.com/hopes-ai-club/caffeineIntakeHistory/issues/58)
