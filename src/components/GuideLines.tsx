import React from 'react';
import { Line } from 'react-konva';

export interface GuideLine {
  id: string;
  orientation: 'vertical' | 'horizontal';
  position: number;
}

interface GuideLinesProps {
  guides: GuideLine[];
}

const GuideLines: React.FC<GuideLinesProps> = ({ guides }) => {
  return (
    <>
      {guides.map((guide) => (
        <Line
          key={guide.id}
          points={
            guide.orientation === 'horizontal'
              ? [-6000, 0, 6000, 0]
              : [0, -6000, 0, 6000]
          }
          stroke="rgb(0, 161, 255)"
          strokeWidth={1}
          dash={[4, 6]}
          listening={false}
          x={guide.orientation === 'vertical' ? guide.position : 0}
          y={guide.orientation === 'horizontal' ? guide.position : 0}
        />
      ))}
    </>
  );
};

export default GuideLines;