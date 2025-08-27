import Konva from 'konva';
import type { GuideLine } from '../components/GuideLines';

export const GUIDELINE_OFFSET = 5;

export type SnapType = 'start' | 'center' | 'end';

export interface SnapPoint {
  guide: number;
  offset: number;
  snap: SnapType;
}

export interface SnappingEdges {
  vertical: SnapPoint[];
  horizontal: SnapPoint[];
}

export interface GuideResult {
  lineGuide: number;
  offset: number;
  orientation: 'vertical' | 'horizontal';
  snap: SnapType;
}

// ステージやオブジェクトのスナップポイントを取得
export const getLineGuideStops = (skipShape: Konva.Shape, stageWidth: number, stageHeight: number) => {
  const stage = skipShape.getStage();
  if (!stage) return { vertical: [], horizontal: [] };

  // ステージの境界と中央
  const vertical = [0, stageWidth / 2, stageWidth];
  const horizontal = [0, stageHeight / 2, stageHeight];

  // 他のオブジェクトのエッジと中央
  stage.find('.draggable-element').forEach((guideItem) => {
    if (guideItem === skipShape) return;
    
    const box = guideItem.getClientRect();
    vertical.push(box.x, box.x + box.width, box.x + box.width / 2);
    horizontal.push(box.y, box.y + box.height, box.y + box.height / 2);
  });

  return { vertical, horizontal };
};

// オブジェクトのスナップエッジを取得
export const getObjectSnappingEdges = (node: Konva.Shape): SnappingEdges => {
  const box = node.getClientRect();
  const absPos = node.absolutePosition();

  return {
    vertical: [
      {
        guide: Math.round(box.x),
        offset: Math.round(absPos.x - box.x),
        snap: 'start',
      },
      {
        guide: Math.round(box.x + box.width / 2),
        offset: Math.round(absPos.x - box.x - box.width / 2),
        snap: 'center',
      },
      {
        guide: Math.round(box.x + box.width),
        offset: Math.round(absPos.x - box.x - box.width),
        snap: 'end',
      },
    ],
    horizontal: [
      {
        guide: Math.round(box.y),
        offset: Math.round(absPos.y - box.y),
        snap: 'start',
      },
      {
        guide: Math.round(box.y + box.height / 2),
        offset: Math.round(absPos.y - box.y - box.height / 2),
        snap: 'center',
      },
      {
        guide: Math.round(box.y + box.height),
        offset: Math.round(absPos.y - box.y - box.height),
        snap: 'end',
      },
    ],
  };
};

// ガイドラインを計算
export const getGuides = (
  lineGuideStops: ReturnType<typeof getLineGuideStops>,
  itemBounds: SnappingEdges
): GuideResult[] => {
  const resultV: Array<{
    lineGuide: number;
    diff: number;
    snap: SnapType;
    offset: number;
  }> = [];

  const resultH: Array<{
    lineGuide: number;
    diff: number;
    snap: SnapType;
    offset: number;
  }> = [];

  // 垂直ガイドライン
  lineGuideStops.vertical.forEach((lineGuide) => {
    itemBounds.vertical.forEach((itemBound) => {
      const diff = Math.abs(lineGuide - itemBound.guide);
      if (diff < GUIDELINE_OFFSET) {
        resultV.push({
          lineGuide,
          diff,
          snap: itemBound.snap,
          offset: itemBound.offset,
        });
      }
    });
  });

  // 水平ガイドライン
  lineGuideStops.horizontal.forEach((lineGuide) => {
    itemBounds.horizontal.forEach((itemBound) => {
      const diff = Math.abs(lineGuide - itemBound.guide);
      if (diff < GUIDELINE_OFFSET) {
        resultH.push({
          lineGuide,
          diff,
          snap: itemBound.snap,
          offset: itemBound.offset,
        });
      }
    });
  });

  const guides: GuideResult[] = [];

  // 最も近いガイドラインを選択
  const minV = resultV.sort((a, b) => a.diff - b.diff)[0];
  const minH = resultH.sort((a, b) => a.diff - b.diff)[0];

  if (minV) {
    guides.push({
      lineGuide: minV.lineGuide,
      offset: minV.offset,
      orientation: 'vertical',
      snap: minV.snap,
    });
  }

  if (minH) {
    guides.push({
      lineGuide: minH.lineGuide,
      offset: minH.offset,
      orientation: 'horizontal',
      snap: minH.snap,
    });
  }

  return guides;
};

// ガイドライン表示用のデータに変換
export const convertToGuideLines = (guides: GuideResult[]): GuideLine[] => {
  return guides.map((guide, index) => ({
    id: `guide-${index}`,
    orientation: guide.orientation,
    position: guide.lineGuide,
  }));
};

// スナップ位置を適用
export const applySnap = (target: Konva.Shape, guides: GuideResult[]) => {
  const absPos = target.absolutePosition();
  
  guides.forEach((guide) => {
    switch (guide.snap) {
      case 'start':
      case 'center':
      case 'end':
        if (guide.orientation === 'vertical') {
          absPos.x = guide.lineGuide + guide.offset;
        } else {
          absPos.y = guide.lineGuide + guide.offset;
        }
        break;
    }
  });
  
  target.absolutePosition(absPos);
};