import { atom } from 'jotai';
import type { Document, Element } from '../domain/models';

export const documentAtom = atom<Document | null>(null);

export const currentSlideIdAtom = atom<string | null>(null);
export const selectionAtom = atom<string[]>([]);
export const hoveredIdAtom = atom<string | null>(null);

export const editingTextIdAtom = atom<string | null>(null);
export const editingTextValueAtom = atom<string>('');
export const editingTextPositionAtom = atom<{ x: number; y: number } | null>(null);

export const editingShapeIdAtom = atom<string | null>(null);
export const editingShapePositionAtom = atom<{ x: number; y: number } | null>(null);

// インライン編集用のatoms
export const inlineEditingTextIdAtom = atom<string | null>(null);
export const inlineEditingElementAtom = atom<any>(null);
export const inlineEditingPositionAtom = atom<{ x: number; y: number; width: number; height: number } | null>(null);

// 図形タイプ別のデフォルト設定
export interface ShapeDefaults {
  fill: { color: string };
  stroke: { color: string; width: number };
  cornerRadius?: number;
}

export const shapeDefaultsAtom = atom<Record<string, ShapeDefaults>>({
  rect: {
    fill: { color: '#3b82f6' },
    stroke: { color: '#1e40af', width: 2 },
    cornerRadius: 0
  },
  ellipse: {
    fill: { color: '#ef4444' },
    stroke: { color: '#dc2626', width: 2 }
  },
  triangle: {
    fill: { color: '#10b981' },
    stroke: { color: '#059669', width: 2 }
  },
  arrow: {
    fill: { color: '#f59e0b' },
    stroke: { color: '#d97706', width: 2 }
  },
  line: {
    fill: { color: '#6b7280' },
    stroke: { color: '#374151', width: 3 }
  }
});

export type PatchEntry = { 
  patches: any[]; 
  inversePatches: any[] 
};

export const historyPastAtom = atom<PatchEntry[]>([]);
export const historyFutureAtom = atom<PatchEntry[]>([]);

export const opTransactionAtom = atom<boolean>(false);

// テキストのデフォルト設定
export interface TextDefaults {
  font: {
    family: string;
    size: number;
    color: string;
    weight: number;
  };
  align: 'left' | 'center' | 'right';
}

export const textDefaultsAtom = atom<TextDefaults>({
  font: {
    family: 'Arial',
    size: 24,
    color: '#000000',
    weight: 400
  },
  align: 'left'
});

// コピー・ペースト用のatom
export const clipboardAtom = atom<Element[]>([]);

// スライドアスペクト比用のatom
export type AspectRatio = '4:3' | '16:9';
export const aspectRatioAtom = atom<AspectRatio>('16:9');

// 矩形選択用のatom
export interface SelectionBox {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}
export const selectionBoxAtom = atom<SelectionBox | null>(null);
export const isDraggingSelectionAtom = atom<boolean>(false);