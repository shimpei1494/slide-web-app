import { useEffect } from 'react';
import { useAtomValue } from 'jotai';
import { selectionAtom, currentSlideIdAtom } from '../state/atoms';
import { undo, redo, removeElement } from '../domain/actions';

export const useHotkeys = () => {
  const selection = useAtomValue(selectionAtom);
  const currentSlideId = useAtomValue(currentSlideIdAtom);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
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
  }, [selection, currentSlideId]);
};