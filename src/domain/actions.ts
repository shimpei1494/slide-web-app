import { produceWithPatches, applyPatches } from 'immer';
import { getDefaultStore } from 'jotai';
import { documentAtom, historyPastAtom, historyFutureAtom } from '../state/atoms';
import type { Element } from './models';

const store = getDefaultStore();

export function updateElement(slideId: string, elId: string, updater: (e: any) => void) {
  const doc = store.get(documentAtom);
  if (!doc) return;

  console.log('updateElement called:', { slideId, elId });
  
  const [next, patches, inversePatches] = produceWithPatches(doc, draft => {
    const slide = draft.slides.find(s => s.id === slideId);
    if (!slide) {
      console.log('Slide not found:', slideId);
      return;
    }
    
    const idx = slide.elements.findIndex(e => e.id === elId);
    if (idx >= 0) {
      console.log('Before update:', slide.elements[idx]);
      updater(slide.elements[idx]);
      console.log('After update:', slide.elements[idx]);
    } else {
      console.log('Element not found:', elId);
    }
    draft.updatedAt = new Date().toISOString();
  });

  console.log('Setting new document state');
  store.set(documentAtom, next);
  store.set(historyPastAtom, p => [...p, { patches, inversePatches }]);
  store.set(historyFutureAtom, []);
}

export function addElement(slideId: string, element: Element) {
  const doc = store.get(documentAtom);
  if (!doc) return;

  const [next, patches, inversePatches] = produceWithPatches(doc, draft => {
    const slide = draft.slides.find(s => s.id === slideId);
    if (!slide) return;
    
    slide.elements.push(element);
    draft.updatedAt = new Date().toISOString();
  });

  store.set(documentAtom, next);
  store.set(historyPastAtom, p => [...p, { patches, inversePatches }]);
  store.set(historyFutureAtom, []);
}

export function removeElement(slideId: string, elementId: string) {
  const doc = store.get(documentAtom);
  if (!doc) return;

  const [next, patches, inversePatches] = produceWithPatches(doc, draft => {
    const slide = draft.slides.find(s => s.id === slideId);
    if (!slide) return;
    
    const idx = slide.elements.findIndex(e => e.id === elementId);
    if (idx >= 0) {
      slide.elements.splice(idx, 1);
    }
    draft.updatedAt = new Date().toISOString();
  });

  store.set(documentAtom, next);
  store.set(historyPastAtom, p => [...p, { patches, inversePatches }]);
  store.set(historyFutureAtom, []);
}

export function undo() {
  const past = store.get(historyPastAtom);
  if (past.length === 0) return;
  
  const last = past[past.length - 1];
  const doc = store.get(documentAtom);
  if (!doc) return;
  
  const prev = applyPatches(doc, last.inversePatches);
  
  store.set(documentAtom, prev);
  store.set(historyPastAtom, past.slice(0, -1));
  store.set(historyFutureAtom, f => [last, ...f]);
}

export function redo() {
  const future = store.get(historyFutureAtom);
  if (future.length === 0) return;
  
  const first = future[0];
  const doc = store.get(documentAtom);
  if (!doc) return;
  
  const next = applyPatches(doc, first.patches);
  
  store.set(documentAtom, next);
  store.set(historyPastAtom, p => [...p, first]);
  store.set(historyFutureAtom, future.slice(1));
}

// Z-order操作のアクション
export function bringToFront(slideId: string, elementId: string) {
  const doc = store.get(documentAtom);
  if (!doc) return;

  const [next, patches, inversePatches] = produceWithPatches(doc, draft => {
    const slide = draft.slides.find(s => s.id === slideId);
    if (!slide) return;
    
    // 最大z値を取得
    const maxZ = slide.elements.reduce((max, el) => Math.max(max, el.z), 0);
    
    // 対象要素のz値を最大z値+1に設定
    const element = slide.elements.find(e => e.id === elementId);
    if (element) {
      element.z = maxZ + 1;
    }
    draft.updatedAt = new Date().toISOString();
  });

  store.set(documentAtom, next);
  store.set(historyPastAtom, p => [...p, { patches, inversePatches }]);
  store.set(historyFutureAtom, []);
}

export function sendToBack(slideId: string, elementId: string) {
  const doc = store.get(documentAtom);
  if (!doc) return;

  const [next, patches, inversePatches] = produceWithPatches(doc, draft => {
    const slide = draft.slides.find(s => s.id === slideId);
    if (!slide) return;
    
    // 最小z値を取得
    const minZ = slide.elements.reduce((min, el) => Math.min(min, el.z), Infinity);
    
    // 対象要素のz値を最小z値-1に設定
    const element = slide.elements.find(e => e.id === elementId);
    if (element) {
      element.z = minZ - 1;
    }
    draft.updatedAt = new Date().toISOString();
  });

  store.set(documentAtom, next);
  store.set(historyPastAtom, p => [...p, { patches, inversePatches }]);
  store.set(historyFutureAtom, []);
}

export function bringForward(slideId: string, elementId: string) {
  const doc = store.get(documentAtom);
  if (!doc) return;

  const [next, patches, inversePatches] = produceWithPatches(doc, draft => {
    const slide = draft.slides.find(s => s.id === slideId);
    if (!slide) return;
    
    const element = slide.elements.find(e => e.id === elementId);
    if (!element) return;
    
    // 現在のz値より大きい中で最小のz値を持つ要素を探す
    const elementsAbove = slide.elements
      .filter(el => el.z > element.z)
      .sort((a, b) => a.z - b.z);
    
    if (elementsAbove.length > 0) {
      // 次の要素とz値を入れ替える
      const nextElement = elementsAbove[0];
      const tempZ = element.z;
      element.z = nextElement.z;
      nextElement.z = tempZ;
    }
    draft.updatedAt = new Date().toISOString();
  });

  store.set(documentAtom, next);
  store.set(historyPastAtom, p => [...p, { patches, inversePatches }]);
  store.set(historyFutureAtom, []);
}

export function sendBackward(slideId: string, elementId: string) {
  const doc = store.get(documentAtom);
  if (!doc) return;

  const [next, patches, inversePatches] = produceWithPatches(doc, draft => {
    const slide = draft.slides.find(s => s.id === slideId);
    if (!slide) return;
    
    const element = slide.elements.find(e => e.id === elementId);
    if (!element) return;
    
    // 現在のz値より小さい中で最大のz値を持つ要素を探す
    const elementsBelow = slide.elements
      .filter(el => el.z < element.z)
      .sort((a, b) => b.z - a.z);
    
    if (elementsBelow.length > 0) {
      // 前の要素とz値を入れ替える
      const prevElement = elementsBelow[0];
      const tempZ = element.z;
      element.z = prevElement.z;
      prevElement.z = tempZ;
    }
    draft.updatedAt = new Date().toISOString();
  });

  store.set(documentAtom, next);
  store.set(historyPastAtom, p => [...p, { patches, inversePatches }]);
  store.set(historyFutureAtom, []);
}