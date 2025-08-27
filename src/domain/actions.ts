import { produceWithPatches, applyPatches } from 'immer';
import { getDefaultStore } from 'jotai';
import { documentAtom, historyPastAtom, historyFutureAtom } from '../state/atoms';
import type { Document, Element } from './models';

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