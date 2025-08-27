import React, { useEffect, useRef } from 'react';
import { Transformer } from 'react-konva';
import { useAtomValue } from 'jotai';
import { selectionAtom } from '../state/atoms';
import Konva from 'konva';

const TransformerOverlay: React.FC = () => {
  const transformerRef = useRef<Konva.Transformer>(null);
  const selection = useAtomValue(selectionAtom);

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) return;

    if (selection.length === 0) {
      transformer.nodes([]);
      return;
    }

    const stage = transformer.getStage();
    if (!stage) return;

    const nodes = selection
      .map(id => stage.findOne(`#${id}`))
      .filter(node => node) as Konva.Node[];

    transformer.nodes(nodes);
  }, [selection]);

  const handleTransformEnd = () => {
    const transformer = transformerRef.current;
    if (!transformer) return;

    const nodes = transformer.nodes();
    nodes.forEach((node) => {
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();
      
      if (node instanceof Konva.Rect || node instanceof Konva.Ellipse) {
        const width = Math.max(1, node.width() * scaleX);
        const height = Math.max(1, node.height() * scaleY);
        
        node.width(width);
        node.height(height);
        node.scaleX(1);
        node.scaleY(1);
      }
    });
  };

  return (
    <Transformer
      ref={transformerRef}
      onTransformEnd={handleTransformEnd}
      boundBoxFunc={(oldBox, newBox) => {
        if (newBox.width < 5 || newBox.height < 5) {
          return oldBox;
        }
        return newBox;
      }}
    />
  );
};

export default TransformerOverlay;