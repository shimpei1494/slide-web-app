import React, { useRef } from 'react';
import { Stage, Layer } from 'react-konva';
import { useAtomValue, useSetAtom } from 'jotai';
import { documentAtom, currentSlideIdAtom, selectionAtom } from '../state/atoms';
import LayerElements from './LayerElements';
import TransformerOverlay from './TransformerOverlay';

interface CanvasStageProps {
  width: number;
  height: number;
}

const CanvasStage: React.FC<CanvasStageProps> = ({ width, height }) => {
  const stageRef = useRef(null);
  const document = useAtomValue(documentAtom);
  const currentSlideId = useAtomValue(currentSlideIdAtom);
  const setSelection = useSetAtom(selectionAtom);

  const currentSlide = document?.slides.find(slide => slide.id === currentSlideId);

  const handleStageClick = (e: any) => {
    if (e.target === e.target.getStage()) {
      setSelection([]);
    }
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
    </div>
  );
};

export default CanvasStage;