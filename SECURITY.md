# セキュリティガイドライン

このドキュメントは、musube-react の現行実装に合わせた説明です。画面側の対策だけでは公開可否を判断できません。サーバー側の認可・Cookie・Origin 検査・レート制限と、配信ホストの HTTPS / セキュリティヘッダーが別途必要です。

## 現行の実装

### 1. 認証と通信
- 実装場所: `src/utils/apiClient.ts` と各画面の axios 呼び出し
- 内容:
  - 認証は Cookie 前提で、`withCredentials: true` を使う
  - ログイン状態は `GET /users/me` の成否で判定する
  - ログイン中の API が 401 を返したときは、ログイン画面へ戻して再ログインを求める
  - 画面上のログイン判定やカテゴリ表示制御は補助であり、権限の最終判断はサーバーが行う

### 2. CSRF について
- 現行 API は CSRF トークンを必須にしていない
- 書き込み防御はサーバー側の Origin 検査と Cookie 属性に依存する
- `apiClient` は Cookie の `csrftoken` があれば `X-CSRFToken` を付けるが、これは現行サーバーの拒否条件ではない
- 多くの画面は生の axios を使っており、CSRF ヘッダーを付けない

### 3. 入力値の扱い
- 実装場所: `src/utils/validation.ts`
- 内容:
  - ログイン時のメール形式確認
  - 投稿フォームの長さ確認と、簡易なタグ除去
- 画面の検証は回避できる。長さや形式の強制はサーバー側で行う
- 投稿・コメント・検索結果は React のテキストとして描画する。`dangerouslySetInnerHTML` は使わない

### 4. セキュリティヘッダー
- `src/utils/security.ts` の `setSecurityHeaders()` は何もしない
- `public/index.html` には `Referrer-Policy` 相当の `<meta name="referrer" content="no-referrer">` だけを置いている
- CSP、`X-Frame-Options` / `frame-ancestors`、`X-Content-Type-Options`、HSTS は配信サーバーまたは CDN で設定する
- クライアント JavaScript ではこれらの応答ヘッダーを付けられない

### 5. セッション
- 実装場所: `src/utils/security.ts`, `src/contexts/AuthContext.tsx`
- 内容:
  - 画面側に 30 分の無操作タイマーがある
  - 期限切れ時はログアウト API を呼び、画面上のログイン状態を落とす
- このタイマーは補助である。Cookie の寿命、失効、アイドル期限はサーバーが管理する

### 6. エラー表示
- 利用者には固定の文言を出す
- サーバーの生メッセージは画面に出さない
- 本番ビルドでは API エラーの詳細をコンソールへ出さない

### 7. 確認トークン
- 有効化、プロフィール変更確認、パスワード再設定は、読み取り後に URL から `token` を消す
- トークンの寿命、一回限り、保存方法はサーバー側の課題である

### 8. ユーザー検索
- 画面は検索結果にユーザー名だけを表示する
- 一般利用者向けの検索 API はユーザー名だけを返す前提で、姓名・所属・会員種別・自己紹介を画面は扱わない

### 9. 本人確認と所属申請
- メールアドレス変更とパスワード変更は、画面で現行パスワードを入力して送る
- 企業会員・医療会員の登録と所属変更は、メール認証のあとも管理者承認待ちとして表示する
- 管理者画面は `GET /admin/category-requests` の一覧と `PATCH /admin/category-requests/:id` の承認・却下を使う

### 10. 登録と再送の表示
- 登録と再送の成功表示は、重複登録かどうかを画面から区別しない

### 11. 環境変数
- `.env` 系ファイルは Git 管理しない。例外は `.env.example` のみ
- `REACT_APP_` の値はブラウザ向けバンドルに含まれる。秘密情報を入れない
- 本番ビルドではソースマップを出さない設定にしている

## 使用方法

### 環境変数
```bash
cp .env.example .env
# .env を編集して API の URL を設定する
```

### 入力値検証
```typescript
import { validateAndSanitizePost } from '../utils/validation';

const validation = validateAndSanitizePost(title, content);
if (!validation.isValid) {
  // 画面上のエラー表示
}
```

## 本番公開時に別途必要なこと

- HTTPS を使う
- 配信側で CSP、フレーム拒否、`Referrer-Policy`、HSTS を付ける
- サーバーが認証、カテゴリ権限、本人確認、Origin 検査を強制する
- 検索の返却項目、登録・所属変更の資格確認、トークン保存、レート制限はサーバー側で扱う
- 開発用の `npm start` をインターネットへ出さない

このリポジトリの画面修正だけでは、不特定多数向けの公開が安全になったとは言えない。

## 依存関係
```bash
npm audit
```

## セキュリティ問題の報告

1. 公開の Issue ではなく、プライベートな方法で報告する
2. 秘密情報や攻撃手順を公開の場に書かない
