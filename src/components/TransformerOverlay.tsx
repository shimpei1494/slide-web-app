import React, { useEffect, useRef } from 'react';
import { Transformer } from 'react-konva';
import { useAtomValue } from 'jotai';
import { selectionAtom, currentSlideIdAtom } from '../state/atoms';
import { updateElement } from '../domain/actions';
import Konva from 'konva';

const TransformerOverlay: React.FC = () => {
  const transformerRef = useRef<Konva.Transformer>(null);
  const selection = useAtomValue(selectionAtom);
  const currentSlideId = useAtomValue(currentSlideIdAtom);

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
    if (!transformer || !currentSlideId) return;

    const nodes = transformer.nodes();
    
    // 複数選択時の処理
    if (nodes.length > 1) {
      nodes.forEach((node) => {
        const elementId = node.id();
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        const rotation = node.rotation();
        
        // 各ノードのタイプに応じて適切に処理
        if (node instanceof Konva.Text) {
          const newWidth = Math.max(50, node.width() * scaleX);
          const newHeight = Math.max(20, node.height() * scaleY);
          
          node.width(newWidth);
          node.height(newHeight);
          node.scaleX(1);
          node.scaleY(1);
          
          updateElement(currentSlideId, elementId, (element) => {
            element.w = newWidth;
            element.h = newHeight;
            element.x = node.x();
            element.y = node.y();
            if (rotation !== 0) {
              (element as any).rotation = rotation;
            }
          });
        } else if (node instanceof Konva.Group) {
          const width = Math.max(20, node.width() * scaleX);
          const height = Math.max(5, node.height() * scaleY);
          
          // Group内のArrowを更新
          const arrow = node.findOne('Arrow') as Konva.Arrow;
          if (arrow) {
            const fixedPointerLength = 20;
            const fixedPointerWidth = Math.min(height * 0.8, 16);
            const lineLength = Math.max(fixedPointerLength + 10, width - fixedPointerLength);
            
            arrow.points([0, height / 2, lineLength, height / 2]);
            arrow.pointerLength(fixedPointerLength);
            arrow.pointerWidth(fixedPointerWidth);
          }
          
          // Group内のクリック判定用Rectを更新
          const clickRect = node.findOne('Rect') as Konva.Rect;
          if (clickRect) {
            clickRect.width(width);
            clickRect.height(height);
          }
          
          node.width(width);
          node.height(height);
          node.scaleX(1);
          node.scaleY(1);
          
          updateElement(currentSlideId, elementId, (element) => {
            element.w = width;
            element.h = height;
            element.x = node.x();
            element.y = node.y();
            if (rotation !== 0) {
              (element as any).rotation = rotation;
            }
          });
        } else {
          // その他の図形
          const width = Math.max(1, node.width() * scaleX);
          const height = Math.max(1, node.height() * scaleY);
          
          node.width(width);
          node.height(height);
          node.scaleX(1);
          node.scaleY(1);
          
          updateElement(currentSlideId, elementId, (element) => {
            element.w = width;
            element.h = height;
            element.x = node.x();
            element.y = node.y();
            if (rotation !== 0) {
              (element as any).rotation = rotation;
            }
          });
        }
      });
      
      return;
    }

    // 単一選択時の既存処理
    const node = nodes[0];
    if (!node) return;
    
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    const rotation = node.rotation();
    const elementId = node.id();
    
    if (node instanceof Konva.Text) {
      // テキストノードの場合：フォントサイズは変更せず、ボックスサイズのみ変更
      const newWidth = Math.max(50, node.width() * scaleX);
      const newHeight = Math.max(20, node.height() * scaleY);
      
      // Konvaノードのサイズを更新
      node.width(newWidth);
      node.height(newHeight);
      node.scaleX(1);
      node.scaleY(1);
      
      // データモデルも更新
      updateElement(currentSlideId, elementId, (element) => {
        element.w = newWidth;
        element.h = newHeight;
        element.x = node.x();
        element.y = node.y();
        if (rotation !== 0) {
          (element as any).rotation = rotation;
        }
      });
    } else if (node instanceof Konva.Group) {
      // Groupの場合（矢印や線）
      const width = Math.max(20, node.width() * scaleX);
      const height = Math.max(5, node.height() * scaleY);
      
      // Group内のArrowを探して更新
      const arrow = node.findOne('Arrow') as Konva.Arrow;
      if (arrow) {
        // 矢印の先端サイズを固定値で計算
        const fixedPointerLength = 20;
        const fixedPointerWidth = Math.min(height * 0.8, 16);
        const lineLength = Math.max(fixedPointerLength + 10, width - fixedPointerLength);
        
        arrow.points([0, height / 2, lineLength, height / 2]);
        arrow.pointerLength(fixedPointerLength);
        arrow.pointerWidth(fixedPointerWidth);
      }
      
      // Group内のクリック判定用Rectを更新
      const clickRect = node.findOne('Rect') as Konva.Rect;
      if (clickRect) {
        clickRect.width(width);
        clickRect.height(height);
      }
      
      node.width(width);
      node.height(height);
      node.scaleX(1);
      node.scaleY(1);
      
      // データモデルも更新
      updateElement(currentSlideId, elementId, (element) => {
        element.w = width;
        element.h = height;
        element.x = node.x();
        element.y = node.y();
        if (rotation !== 0) {
          (element as any).rotation = rotation;
        }
      });
    } else if (node instanceof Konva.Rect || node instanceof Konva.Ellipse || node instanceof Konva.RegularPolygon || node instanceof Konva.Line || node instanceof Konva.Arrow) {
      // その他の図形ノードの場合：従来通りのスケーリング
      const width = Math.max(1, node.width() * scaleX);
      const height = Math.max(1, node.height() * scaleY);
      
      node.width(width);
      node.height(height);
      node.scaleX(1);
      node.scaleY(1);
      
      // データモデルも更新
      updateElement(currentSlideId, elementId, (element) => {
        element.w = width;
        element.h = height;
        element.x = node.x();
        element.y = node.y();
        if (rotation !== 0) {
          (element as any).rotation = rotation;
        }
      });
    }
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