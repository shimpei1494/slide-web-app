# ⚡ SlideForge Pro

**プロフェッショナル スライド エディター**

モダンなWebテクノロジーを使用して構築された、包括的なReactベースのスライド編集アプリケーションです。リッチテキスト編集、図形描画機能、プロフェッショナルな出力機能（PDF/PPTX）を提供します。

![SlideForge Pro](https://img.shields.io/badge/SlideForge-Pro-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-19.1.1-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Latest-3178C6?style=for-the-badge&logo=typescript)

## ✨ 主な機能

### 📝 豊富な編集機能
- **図形作成**: 四角形、円、三角形、矢印、線、テキストボックス
- **テキスト編集**: インライン編集、フォント設定、色変更、配置調整
- **変形操作**: リサイズ、回転、移動（複数選択対応）
- **レイヤー管理**: Z軸順序の制御

### 🎯 高度な選択システム
- **個別選択**: クリックによる要素選択
- **複数選択**: Ctrl+クリックまたはドラッグ選択
- **矩形選択**: ドラッグによる範囲選択
- **スナップ機能**: 自動整列ガイドライン

### 📤 プロフェッショナル出力
- **PDF出力**: 高品質な画像ベース出力
- **PPTX出力**: 編集可能なPowerPoint形式
- **アスペクト比**: 4:3と16:9の両方サポート

### ⌨️ キーボードショートカット
- `Ctrl+Z`: 元に戻す
- `Ctrl+Y`: やり直し  
- `Ctrl+C`: コピー
- `Ctrl+V`: ペースト

## 🚀 クイックスタート

### 必要環境
- Node.js 18以上
- npm または yarn

### インストール

```bash
# リポジトリをクローン
git clone <repository-url>
cd slide-web-app

# 依存関係をインストール
npm install

# 開発サーバーを起動
npm run dev
```

アプリケーションは `http://localhost:5173` で起動します。

### ビルドとデプロイ

```bash
# 本番用ビルド
npm run build

# ビルドのプレビュー
npm run preview

# コード品質チェック
npm run lint
```

## 🎨 使用方法

### 基本操作

1. **オブジェクト作成**
   - ツールバーの図形ボタンをクリック
   - 四角形、円、三角形、矢印、線、テキストから選択

2. **テキスト編集**
   - テキストボックスをダブルクリック
   - インライン編集モードで直接入力
   - ツールバーでフォント設定を調整

3. **オブジェクト操作**
   - ドラッグで移動
   - 角をドラッグしてリサイズ
   - 回転ハンドルで回転

4. **複数選択**
   - Ctrl+クリックで複数選択
   - またはドラッグで範囲選択
   - 一括変形操作が可能

### エクスポート機能

#### PDF出力
- 現在の表示をそのまま高品質PDFに変換
- 視覚的に完全一致
- 印刷やプレゼンテーション用途に最適

#### PPTX出力  
- PowerPointで編集可能な形式で出力
- ネイティブなPowerPointオブジェクトに変換
- 細かな見た目の差異はありますが、編集継続可能

## 🏗️ 技術スタック

### フロントエンド
- **React 19.1.1** - UIフレームワーク
- **TypeScript** - 型安全性
- **Vite** - ビルドツール＆開発サーバー

### 状態管理
- **Jotai 2.13.1** - アトミック状態管理
- **Immer 10.1.1** - イミュータブル更新とUndo/Redo

### グラフィックス
- **Konva 9.3.22** - キャンバスレンダリングエンジン
- **React-Konva 19.0.7** - React統合

### 出力機能
- **jsPDF 3.0.2** - PDF生成
- **PptxGenJS 4.0.1** - PowerPoint生成

## 📁 プロジェクト構造

```
src/
├── components/          # React コンポーネント
│   ├── CanvasStage.tsx     # メインキャンバス
│   ├── LayerElements.tsx   # 要素レンダリング
│   ├── TransformerOverlay.tsx # 変形ハンドル
│   ├── TextToolbar.tsx     # テキスト編集ツール
│   ├── InlineTextEditor.tsx # インライン編集
│   ├── GuideLines.tsx      # スナップガイド
│   ├── SelectionBox.tsx    # 選択範囲
│   └── HelpModal.tsx       # ヘルプダイアログ
├── domain/              # ビジネスロジック
│   ├── models.ts           # データモデル
│   └── actions.ts          # 状態更新アクション
├── state/               # 状態管理
│   └── atoms.ts            # Jotai atoms
├── utils/               # ユーティリティ
│   ├── pdfExport.ts        # PDF出力
│   └── pptxExport.ts       # PPTX出力
├── hooks/               # カスタムフック
│   └── useHotkeys.ts       # キーボードショートカット
└── App.tsx              # メインアプリケーション
```

## 🎯 アーキテクチャの特徴

### 状態管理（Jotai + Immer）
- アトミックな状態管理で高いパフォーマンス
- Immerによるイミュータブル更新
- パッチベースのUndo/Redoシステム

### キャンバスシステム（React-Konva）
- 高性能な2Dレンダリング
- リアルタイム変形操作
- 複数要素の同時操作サポート

### エクスポートシステム
- **PDF**: キャンバス→画像変換で完全再現
- **PPTX**: 要素別変換でネイティブPowerPointオブジェクト生成

## 🛠️ 開発者向け情報

### コマンド一覧
```bash
npm run dev      # 開発サーバー起動
npm run build    # 本番ビルド
npm run preview  # ビルド結果のプレビュー
npm run lint     # ESLintによるコード品質チェック
```

### デバッグ
- React DevTools推奨
- Jotai DevToolsでアトム状態確認可能
- TypeScriptエラーはVSCodeで確認

### 貢献について
1. フォークしてください
2. フィーチャーブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add some amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

## 🔧 カスタマイズ

### テーマの変更
`src/App.tsx` のスタイル定数を編集してUIテーマをカスタマイズできます。

### 新しい図形の追加
1. `src/domain/models.ts` に新しい図形タイプを追加
2. `src/components/LayerElements.tsx` でレンダリング処理を実装
3. `src/utils/pptxExport.ts` でPPTX出力対応を追加

### エクスポート形式の追加
`src/utils/` に新しいエクスポートユーティリティを作成し、`CanvasStage.tsx` で統合してください。

## 📋 既知の制限事項

### PPTX出力について
- ブラウザ表示とPowerPointでの表示には若干の差異があります
- 異なるレンダリングエンジンによる仕様上の違いです
- 基本的なレイアウトと内容は正確に再現されます

### パフォーマンス
- 大量の要素（100+）では動作が重くなる場合があります
- 複雑な変形操作時にレンダリング遅延が発生することがあります

## 📝 ライセンス

このプロジェクトはMITライセンスの下で公開されています。詳細は[LICENSE](LICENSE)ファイルを参照してください。

## 🤝 サポート

問題や提案がある場合は、[Issues](../../issues)でお知らせください。

---

**SlideForge Pro** - プロフェッショナルなスライド制作を、もっと簡単に。