import React, { useRef, useState } from 'react';
import { Stage, Layer } from 'react-konva';
import { useAtomValue, useSetAtom } from 'jotai';
import { documentAtom, currentSlideIdAtom, selectionAtom, editingTextIdAtom, editingTextValueAtom, editingTextPositionAtom, editingShapeIdAtom, editingShapePositionAtom } from '../state/atoms';
import LayerElements from './LayerElements';
import TransformerOverlay from './TransformerOverlay';
import TextToolbar from './TextToolbar';
import ShapeToolbar from './ShapeToolbar';
import GuideLines, { type GuideLine } from './GuideLines';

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
  const editingShapeId = useAtomValue(editingShapeIdAtom);
  const setEditingShapeId = useSetAtom(editingShapeIdAtom);
  const setEditingShapePosition = useSetAtom(editingShapePositionAtom);
  
  const [guidelines, setGuidelines] = useState<GuideLine[]>([]);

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
      // 図形編集モードを終了
      if (editingShapeId) {
        setEditingShapeId(null);
        setEditingShapePosition(null);
      }
    }
  };

  const handleCloseTextEditor = () => {
    setEditingTextId(null);
    setEditingTextValue('');
    setEditingTextPosition(null);
  };

  const handleCloseShapeEditor = () => {
    setEditingShapeId(null);
    setEditingShapePosition(null);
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
            <LayerElements 
              elements={currentSlide.elements} 
              stageWidth={width}
              stageHeight={height}
              onGuideLinesChange={setGuidelines}
            />
          )}
        </Layer>
        <Layer>
          <GuideLines guides={guidelines} />
          <TransformerOverlay />
        </Layer>
      </Stage>
      {editingTextId && (
        <TextToolbar onClose={handleCloseTextEditor} />
      )}
      {editingShapeId && (
        <ShapeToolbar onClose={handleCloseShapeEditor} />
      )}
    </div>
  );
};

export default CanvasStage;