# Webスライドエディタ（単ユーザー／フロント重心）設計書

本設計は **ローカルPCで単ユーザー利用** を前提に、**React + TypeScript + react-konva（Canvas） + Jotai（状態）** で最小のスライドエディタを実装する方針です。サーバ・認証・同期は対象外（将来拡張前提）。

---

## 1. 目的・スコープ

* スライドの新規作成／複製／削除
* スライドキャンバス上で **図形／テキスト／画像** の追加・選択・ドラッグ・リサイズ・回転
* 整列・スナップ（簡易）
* レイヤー順序（前面／背面）
* Undo/Redo・ショートカット
* PNG（あるいは簡易PDF）エクスポート
* **ローカルのみで動作**（`localStorage` 保存は任意）

> 将来拡張：マスター/テーマ、コメント、アニメーション、PPTX出力、協調編集など

---

## 2. 技術スタック

* **フロント**: React 18, TypeScript, Vite（または Next.js の SPA 起動）
* **描画**: **react-konva + Konva**（Canvas 2D）

  * ※ Konva v9+ は型定義を同梱。`@types/konva` は不要。
* **状態管理**: **Jotai** (+ Immer patches を用いた Undo/Redo)
* **ユーティリティ**: `immer`（`produceWithPatches` / `applyPatches`）、`nanoid`
* **保存**（任意）: `localStorage` or `localforage`
* **画像読込**: `use-image` など（任意）

---

## 3. 依存関係とバージョン指針

```jsonc
{
  "dependencies": {
    "react": "^18",
    "react-dom": "^18",
    "konva": "^9",
    "react-konva": "^18",
    "jotai": "^2",
    "immer": "^10",
    "nanoid": "^5"
  },
  "devDependencies": {
    "typescript": "^5",
    "vite": "^5"
  }
}
```

> 注意：`react-konva` は React のメジャーに追随します。`konva` と `react-konva` のメジャー整合を取ること。

---

## 4. データモデル（最小）

```ts
// domain/models.ts
export type Document = {
  id: string;
  title: string;
  width: number;   // e.g. 1920
  height: number;  // e.g. 1080
  slides: Slide[];
  createdAt: string;
  updatedAt: string;
};

export type Slide = {
  id: string;
  name?: string;
  elements: Element[];
  background?: { type: 'color'|'image'; value: string };
  thumbnail?: string; // 任意：生成キャッシュ
};

export type Element = TextElement | ShapeElement | ImageElement | GroupElement;

type Base = {
  id: string;
  x: number; y: number; w: number; h: number;
  rotation?: number;
  opacity?: number;
  locked?: boolean;
  z: number;              // レイヤー順
  name?: string;          // 任意ラベル
};

export type TextElement = Base & {
  type: 'text';
  text: string;
  font: { family: string; size: number; weight?: number; color?: string; lineHeight?: number };
  align?: 'left'|'center'|'right';
};

export type ShapeElement = Base & {
  type: 'shape';
  shape: 'rect'|'ellipse'|'triangle'|'diamond'|'arrow'|'line';
  fill?: { color?: string; alpha?: number };
  stroke?: { color?: string; width?: number; dash?: number[] };
  cornerRadius?: number;
  shadow?: { blur: number; offsetX: number; offsetY: number; color: string; alpha?: number };
};

export type ImageElement = Base & {
  type: 'image';
  src: string;        // ObjectURL / dataURL
  naturalW?: number;  // 元画像サイズ（任意）
  naturalH?: number;
  crop?: { x: number; y: number; w: number; h: number };
};

export type GroupElement = Base & {
  type: 'group';
  children: Element[];
};
```

---

## 5. アプリ構成とディレクトリ

```
src/
  app/
    App.tsx
    routes.tsx (任意)
  components/
    CanvasStage.tsx        // Konva Stage/Layers
    LayerElements.tsx      // 各要素を描画
    TransformerOverlay.tsx // 選択用 Transformer
    GuidesLayer.tsx        // スナップ線表示
    SidebarSlides.tsx
    Toolbar.tsx
    Inspector.tsx
  domain/
    models.ts
    actions.ts             // ドメイン操作API（Jotai経由）
    selection.ts           // 選択/ヒットテスト
    snap.ts                // スナップ計算
    export.ts              // PNG/PDF出力
    transform.ts           // 正規化等（scale→w/h 反映）
  state/
    atoms.ts               // jotai atoms（present/past/future/selection）
    history.ts             // Immer patchesベースのundo/redo
    selectors.ts
  hooks/
    useHotkeys.ts
    useImageLoader.ts
  styles/
    global.css
```

---

## 6. 状態管理（Jotai）設計

### 6.1 アトム構成（抜粋）

```ts
// state/atoms.ts
import { atom } from 'jotai';
import type { Document, Slide, Element } from '@/domain/models';

export const documentAtom = atom<Document | null>(null);

// UI選択状態
export const currentSlideIdAtom = atom<string | null>(null);
export const selectionAtom = atom<string[]>([]); // 選択中 Element.id 群
export const hoveredIdAtom = atom<string | null>(null);

// 履歴（past/present/future は patches で保持）
export type PatchEntry = { patches: any[]; inversePatches: any[] };
export const historyPastAtom = atom<PatchEntry[]>([]);
export const historyFutureAtom = atom<PatchEntry[]>([]);

// 操作単位（バッチング）用フラグ（ドラッグ中は連続patchをまとめるなど）
export const opTransactionAtom = atom<boolean>(false);
```

### 6.2 ドメイン操作API（Jotaiアクション）

* `addElement(slideId, element)`
* `updateElement(slideId, elementId, updater)`
* `removeElement(slideId, elementId)`
* `bringToFront / sendToBack / stepForward / stepBackward`
* `duplicateElement`
* `alignElements(type: 'left'|'center'|'right'|'top'|'middle'|'bottom')`
* `groupElements / ungroup`
* `setSelection(ids: string[])`

> すべて **immer の `produceWithPatches`** を用いて documentAtom を更新し、`historyPastAtom` に patches を積む。Undo は `applyPatches`（inverse）を適用、Redo は逆。

---

## 7. 描画構造（Konva）

### 7.1 レイヤー構成

* **BackgroundLayer**: 背景色／背景画像
* **ElementsLayer**: 図形・テキスト・画像（z順でソート）
* **UiLayer**: 選択枠、ガイド線、ハンドル（`Konva.Transformer`）、マウス座標など

### 7.2 Transformer の付け外し

* 複数選択 → 1つの `Konva.Transformer` に `nodes([node1, node2, ...])` をアタッチ
* `onTransformEnd` で **scale を width/height に正規化**、`node.scaleX/Y = 1` に戻す

```ts
// domain/transform.ts
export function normalizeRectTransform(node: Konva.Rect) {
  const scaleX = node.scaleX() || 1;
  const scaleY = node.scaleY() || 1;
  node.width(Math.max(1, node.width() * scaleX));
  node.height(Math.max(1, node.height() * scaleY));
  node.scaleX(1);
  node.scaleY(1);
}
```

---

## 8. 当たり判定・選択

* クリック：最前面からヒットテストして単一選択。Shiftでトグル多選択。
* ドラッグ範囲選択：UI レイヤー上に透明の選択矩形を描く→交差要素を選択。
* ロック要素はヒット対象外。

---

## 9. スナップ & ガイド

* 対象：**キャンバス中心**、**他要素の中心・端**、**グリッド（任意）**
* 実装：

  1. ドラッグ／トランスフォーム中に、対象座標と近い軸（閾値 px）を探索
  2. スナップ補正（x,y or w,h）
  3. ガイド線を UiLayer に描画（`Konva.Line`）
* パフォーマンス：ドラッグ中の探索は **throttle**（例: 16ms）し、候補を事前インデックス化（x/y/中心/端）しておく

---

## 10. テキスト編集

* 表示は `Konva.Text`。**編集時のみ HTML テキストエリアをオーバーレイ**：

  * Stage コンテナの絶対座標に `position: absolute` で `textarea` を配置
  * 編集開始で `Konva.Text.visible(false)`、確定で `true` に戻す
  * フォント・サイズ・行高を `textarea` に合わせてスタイル指定
* 改行・選択範囲・IME を安定させるため、**ブラウザの原生編集**に委ねる

---

## 11. 画像の取り扱い

* 画像追加：`<input type="file">` → `URL.createObjectURL(file)` を `src` に
* Konva.Image は HTMLImageElement を内部で利用 → 事前ローディングフック（`useImage` 等）で描画タイミングを制御
* オプション：自然サイズ `naturalW/H` を保持し、初期配置で縮小

---

## 12. エクスポート

* **PNG**: `stageRef.current.toDataURL({ pixelRatio: 2 })` をダウンロード
* **PDF（簡易）**: `jsPDF` に PNG を1ページ貼り付け（将来はマルチスライド）
* サムネイル（一覧用）：各スライドの `toDataURL({ width: 320, height: 180 })` をキャッシュ

---

## 13. ショートカット

* `Delete/Backspace`: 削除
* `Cmd/Ctrl + Z`: Undo、`Cmd/Ctrl + Shift + Z`: Redo
* `Cmd/Ctrl + C/V`: コピー／ペースト（内部クリップボード）
* 矢印：1px移動、`Shift + 矢印`：10px移動
* `Cmd/Ctrl + D`: 複製
* `Cmd/Ctrl + G / Shift+G`: グループ化／解除

> 実装は `window` の keydown リスナー 1 箇所に集約し、Jotai アクションを呼ぶ

---

## 14. UI 構成

* **トップバー**：新規／保存（ローカル）／アンドゥ・リドゥ／エクスポート
* **左サイド**：スライドサムネイル（追加・複製・削除・ドラッグで並べ替え）
* **中央**：キャンバス（Stage）
* **右サイド**：インスペクタ（位置サイズ、塗り、線、文字、整列、レイヤー上下）

---

## 15. コンポーネント概要

* `CanvasStage.tsx`

  * `Stage` / `Layer` を構築、ズーム（ホイール）・パン（スペース+ドラッグ）対応（任意）
* `LayerElements.tsx`

  * `elements` を z でソートし、型に応じて `Rect/Text/Image` を描画
* `TransformerOverlay.tsx`

  * `selectionAtom` を監視し、選択ノードに `Konva.Transformer` を付与
* `GuidesLayer.tsx`

  * `snap` 計算結果からガイド線を描画
* `SidebarSlides.tsx`

  * サムネイル生成／並べ替え DnD
* `Inspector.tsx`

  * 選択要素のプロパティ編集（双方向に Jotai 更新）

---

## 16. 代表的ロジック（サンプル）

### 16.1 エレメント更新（Immer patches + Jotai）

```ts
// domain/actions.ts
import { produceWithPatches, applyPatches } from 'immer';
import { documentAtom, historyPastAtom, historyFutureAtom } from '@/state/atoms';
import { getDefaultStore } from 'jotai';

const store = getDefaultStore();

export function updateElement(slideId: string, elId: string, updater: (e: any)=>void) {
  const doc = store.get(documentAtom);
  if (!doc) return;

  const [next, patches, inversePatches] = produceWithPatches(doc, draft => {
    const slide = draft.slides.find(s => s.id === slideId)!;
    const idx = slide.elements.findIndex(e => e.id === elId);
    if (idx >= 0) updater(slide.elements[idx]);
    draft.updatedAt = new Date().toISOString();
  });

  store.set(documentAtom, next);
  store.set(historyPastAtom, p => [...p, { patches, inversePatches }]);
  store.set(historyFutureAtom, []); // 未来は破棄
}

export function undo() {
  const past = store.get(historyPastAtom);
  if (past.length === 0) return;
  const last = past[past.length - 1];
  const doc = store.get(documentAtom)!;
  const prev = applyPatches(doc, last.inversePatches);
  store.set(documentAtom, prev);
  store.set(historyPastAtom, past.slice(0, -1));
  store.set(historyFutureAtom, f => [last, ...f]);
}

export function redo() {
  const future = store.get(historyFutureAtom);
  if (future.length === 0) return;
  const first = future[0];
  const doc = store.get(documentAtom)!;
  const next = applyPatches(doc, first.patches);
  store.set(documentAtom, next);
  store.set(historyPastAtom, p => [...p, first]);
  store.set(historyFutureAtom, future.slice(1));
}
```

### 16.2 Konva 変形後の正規化

```ts
// Canvas 内の onTransformEnd など
node.draggable(true);
node.on('transformend', () => {
  normalizeRectTransform(node as Konva.Rect);
  // ノードから値を読み取り、updateElement(...) で Jotai に反映
});
```

---

## 17. パフォーマンス指針

* 再レンダ回数を抑制：`React.memo`、要素ごとに `props` の浅比較
* ドラッグ中は state を低頻度で更新（`requestAnimationFrame` or throttle）
* スナップ候補を事前に配列化（x/y/中心/端）して距離計算を O(n) のまま最小化
* 大量要素時は、編集対象以外はラスタライズ（`cache()`）を検討

---

## 18. エラーハンドリング／安全性

* 画像読み込み失敗→プレースホルダ表示
* 文字入力時の IME 中断・フォーカスロスト→編集確定ルールを統一（`Enter` 確定 / `Esc` 取消）
* Undo スタック無限肥大対策：サイズ上限・操作統合（ドラッグ連続操作は1トランザクション）

---

## 19. 起動方法（ローカル）

1. `npm create vite@latest slide-editor -- --template react-ts`
2. 依存追加：`npm i konva react-konva jotai immer nanoid`
3. エントリ実装（`App.tsx` に Stage・サンプル要素を配置）
4. `npm run dev` で起動

> フォントは `index.html` で読み込み（Canvas 出力に反映させるため、Web フォントは早期ロード推奨）。

---

## 20. 将来拡張（範囲外だが設計で意識）

* **PPTX 出力**：位置・サイズ・テキスト・画像に限定して PptxGenJS で生成
* **マスター/テーマ**：プレースホルダ（title/content/image）を意味ベースで定義し、スライドは override で上書き
* **協調編集**：Yjs/Automerge を導入し、スライド単位で CRDT 分割

---

## 21. リスクとトレードオフ

* **Canvas のテキスト編集は弱い**：HTML オーバーレイで吸収（多少の実装コスト）
* **大量要素での再描画コスト**：`cache()` やレイヤ分割で緩和。最適化の余地あり
* **Undo/Redo の粒度**：パッチ統合ロジックが複雑化しやすい（ドラッグ中まとめる設計で軽減）

---

## 22. 受け入れ基準（MVP）

* 図形/テキスト/画像の追加・選択・移動・リサイズ・回転ができる
* スナップが中心線・他要素端/中心に効く
* Undo/Redo・削除・複製・Z順変更・矢印キー移動
* スライドの追加・並べ替え・削除・サムネイル表示
* PNG エクスポートで見た目どおり出力

---

## 23. 開発タスク（例）

1. Vite + TS + Konva の最小ステージ描画
2. 図形追加・選択・Transformer・正規化
3. テキスト編集（HTMLオーバーレイ）
4. 画像インポート（ObjectURL）
5. スナップ & ガイド線
6. Undo/Redo（Immer patches）
7. スライド一覧 & サムネイル
8. エクスポート（PNG）
9. ショートカット・UI 仕上げ
10. 仕上げ（ローカル保存任意）

---

この設計のまま実装を進めれば、**ローカル単ユーザーの「Googleスライドっぽい」基本体験**を短期で再現できます。必要なら、初期プロジェクトの雛形（最小 `CanvasStage` + `Transformer` 動作）もすぐ出します。
