import React from 'react';
import { Rect } from 'react-konva';
import { useAtomValue } from 'jotai';
import { selectionBoxAtom } from '../state/atoms';

const SelectionBox: React.FC = () => {
  const selectionBox = useAtomValue(selectionBoxAtom);

  if (!selectionBox) return null;

  const { startX, startY, endX, endY } = selectionBox;
  
  // 正規化された矩形の座標を計算
  const x = Math.min(startX, endX);
  const y = Math.min(startY, endY);
  const width = Math.abs(endX - startX);
  const height = Math.abs(endY - startY);

  return (
    <Rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill="rgba(0, 123, 255, 0.1)"
      stroke="rgba(0, 123, 255, 0.8)"
      strokeWidth={1}
      dash={[5, 5]}
      listening={false}
    />
  );
};

export default SelectionBox;