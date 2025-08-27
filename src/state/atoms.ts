import { atom } from 'jotai';
import type { Document } from '../domain/models';

export const documentAtom = atom<Document | null>(null);

export const currentSlideIdAtom = atom<string | null>(null);
export const selectionAtom = atom<string[]>([]);
export const hoveredIdAtom = atom<string | null>(null);

export const editingTextIdAtom = atom<string | null>(null);
export const editingTextValueAtom = atom<string>('');
export const editingTextPositionAtom = atom<{ x: number; y: number } | null>(null);

export const editingShapeIdAtom = atom<string | null>(null);
export const editingShapePositionAtom = atom<{ x: number; y: number } | null>(null);

export type PatchEntry = { 
  patches: any[]; 
  inversePatches: any[] 
};

export const historyPastAtom = atom<PatchEntry[]>([]);
export const historyFutureAtom = atom<PatchEntry[]>([]);

export const opTransactionAtom = atom<boolean>(false);