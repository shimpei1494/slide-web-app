import React, { useEffect } from 'react';
import { useSetAtom, useAtom, useAtomValue } from 'jotai';
import { nanoid } from 'nanoid';
import { documentAtom, currentSlideIdAtom, selectionAtom } from './state/atoms';
import { addElement, undo, redo } from './domain/actions';
import { useHotkeys } from './hooks/useHotkeys';
import CanvasStage from './components/CanvasStage';
import type { Document, ShapeElement, TextElement } from './domain/models';
import './App.css';

function App() {
  const setDocument = useSetAtom(documentAtom);
  const [currentSlideId, setCurrentSlideId] = useAtom(currentSlideIdAtom);
  const setSelection = useSetAtom(selectionAtom);
  const selection = useAtomValue(selectionAtom);
  
  useHotkeys();

  useEffect(() => {
    const slideId = nanoid();
    const initialDocument: Document = {
      id: nanoid(),
      title: 'New Presentation',
      width: 1920,
      height: 1080,
      slides: [
        {
          id: slideId,
          name: 'Slide 1',
          elements: [],
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setDocument(initialDocument);
    setCurrentSlideId(slideId);
  }, [setDocument, setCurrentSlideId]);

  const addRectangle = () => {
    if (!currentSlideId) return;
    
    const rectangle: ShapeElement = {
      id: nanoid(),
      type: 'shape',
      shape: 'rect',
      x: 100,
      y: 100,
      w: 200,
      h: 150,
      z: Date.now(),
      fill: { color: '#3b82f6' },
      stroke: { color: '#1e40af', width: 2 },
    };

    addElement(currentSlideId, rectangle);
  };

  const addText = () => {
    if (!currentSlideId) return;
    
    const textElement: TextElement = {
      id: nanoid(),
      type: 'text',
      text: 'Sample Text',
      x: 300,
      y: 300,
      w: 300,
      h: 100,
      z: Date.now(),
      font: {
        family: 'Arial',
        size: 24,
        color: '#000000'
      },
    };

    addElement(currentSlideId, textElement);
  };

  const addCircle = () => {
    if (!currentSlideId) return;
    
    const circle: ShapeElement = {
      id: nanoid(),
      type: 'shape',
      shape: 'ellipse',
      x: 500,
      y: 200,
      w: 150,
      h: 150,
      z: Date.now(),
      fill: { color: '#ef4444' },
      stroke: { color: '#dc2626', width: 2 },
    };

    addElement(currentSlideId, circle);
  };

  const clearSelection = () => {
    setSelection([]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div style={{ padding: '10px', borderBottom: '1px solid #ccc', display: 'flex', gap: '10px' }}>
        <button onClick={addRectangle}>Add Rectangle</button>
        <button onClick={addCircle}>Add Circle</button>
        <button onClick={addText}>Add Text</button>
        <div style={{ width: '1px', backgroundColor: '#ccc' }} />
        <button onClick={undo}>Undo (Ctrl+Z)</button>
        <button onClick={redo}>Redo (Ctrl+Shift+Z)</button>
        <div style={{ width: '1px', backgroundColor: '#ccc' }} />
        <button 
          onClick={clearSelection}
          disabled={selection.length === 0}
          style={{ opacity: selection.length === 0 ? 0.5 : 1 }}
        >
          Clear Selection ({selection.length})
        </button>
      </div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <CanvasStage width={1200} height={800} />
      </div>
    </div>
  );
}

export default App;
