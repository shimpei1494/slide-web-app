import { useEffect } from 'react';
import { useAtomValue } from 'jotai';
import { selectionAtom, currentSlideIdAtom, inlineEditingTextIdAtom } from '../state/atoms';
import { undo, redo, removeElement } from '../domain/actions';

export const useHotkeys = () => {
  const selection = useAtomValue(selectionAtom);
  const currentSlideId = useAtomValue(currentSlideIdAtom);
  const inlineEditingTextId = useAtomValue(inlineEditingTextIdAtom);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // インライン編集中はグローバルなキーボードショートカットを無効化
      if (inlineEditingTextId) {
        return;
      }

      const isCtrlOrCmd = e.ctrlKey || e.metaKey;

      if (isCtrlOrCmd && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (isCtrlOrCmd && ((e.key === 'z' && e.shiftKey) || e.key === 'y')) {
        e.preventDefault();
        redo();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selection.length > 0 && currentSlideId) {
        e.preventDefault();
        selection.forEach(elementId => {
          removeElement(currentSlideId, elementId);
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selection, currentSlideId, inlineEditingTextId]);
};