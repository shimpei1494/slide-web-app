import React, { useRef } from 'react';
import { Stage, Layer } from 'react-konva';
import { useAtomValue, useSetAtom } from 'jotai';
import { documentAtom, currentSlideIdAtom, selectionAtom, editingTextIdAtom, editingTextValueAtom, editingTextPositionAtom } from '../state/atoms';
import LayerElements from './LayerElements';
import TransformerOverlay from './TransformerOverlay';
import TextToolbar from './TextToolbar';

interface CanvasStageProps {
  width: number;
  height: number;
}

const CanvasStage: React.FC<CanvasStageProps> = ({ width, height }) => {
  const stageRef = useRef(null);
  const document = useAtomValue(documentAtom);
  const currentSlideId = useAtomValue(currentSlideIdAtom);
  const setSelection = useSetAtom(selectionAtom);
  const editingTextId = useAtomValue(editingTextIdAtom);
  const setEditingTextId = useSetAtom(editingTextIdAtom);
  const setEditingTextValue = useSetAtom(editingTextValueAtom);
  const setEditingTextPosition = useSetAtom(editingTextPositionAtom);

  const currentSlide = document?.slides.find(slide => slide.id === currentSlideId);

  const handleStageClick = (e: any) => {
    if (e.target === e.target.getStage()) {
      setSelection([]);
      // テキスト編集モードを終了
      if (editingTextId) {
        setEditingTextId(null);
        setEditingTextValue('');
        setEditingTextPosition(null);
      }
    }
  };

  const handleCloseTextEditor = () => {
    setEditingTextId(null);
    setEditingTextValue('');
    setEditingTextPosition(null);
  };

  return (
    <div className="canvas-container">
      <Stage
        ref={stageRef}
        width={width}
        height={height}
        onClick={handleStageClick}
        onTap={handleStageClick}
      >
        <Layer>
          {currentSlide && (
            <LayerElements elements={currentSlide.elements} />
          )}
        </Layer>
        <Layer>
          <TransformerOverlay />
        </Layer>
      </Stage>
      {editingTextId && (
        <TextToolbar onClose={handleCloseTextEditor} />
      )}
    </div>
  );
};

export default CanvasStage;