import React from 'react';
import { Rect, Ellipse, Text, Line, RegularPolygon, Arrow, Group } from 'react-konva';
import { useSetAtom, useAtomValue } from 'jotai';
import { selectionAtom, currentSlideIdAtom, editingTextIdAtom, editingTextValueAtom, editingTextPositionAtom, editingShapeIdAtom, editingShapePositionAtom } from '../state/atoms';
import { updateElement } from '../domain/actions';
import type { Element, ShapeElement, TextElement } from '../domain/models';
import { getLineGuideStops, getObjectSnappingEdges, getGuides, convertToGuideLines, applySnap } from '../utils/snapUtils';
import type { GuideLine } from './GuideLines';
import Konva from 'konva';

interface LayerElementsProps {
  elements: Element[];
  stageWidth: number;
  stageHeight: number;
  onGuideLinesChange: (guidelines: GuideLine[]) => void;
}

const LayerElements: React.FC<LayerElementsProps> = ({ elements, stageWidth, stageHeight, onGuideLinesChange }) => {
  const setSelection = useSetAtom(selectionAtom);
  const currentSlideId = useAtomValue(currentSlideIdAtom);
  const setEditingTextId = useSetAtom(editingTextIdAtom);
  const setEditingTextValue = useSetAtom(editingTextValueAtom);
  const setEditingTextPosition = useSetAtom(editingTextPositionAtom);
  const setEditingShapeId = useSetAtom(editingShapeIdAtom);
  const setEditingShapePosition = useSetAtom(editingShapePositionAtom);
  const sortedElements = [...elements].sort((a, b) => a.z - b.z);

  const handleElementClick = (elementId: string, e: any) => {
    e.cancelBubble = true;
    if (e.evt.shiftKey) {
      setSelection(prev => 
        prev.includes(elementId) 
          ? prev.filter(id => id !== elementId)
          : [...prev, elementId]
      );
    } else {
      setSelection([elementId]);
    }
  };

  const handleDragMove = (_elementId: string, e: any) => {
    const node = e.target as Konva.Shape;
    
    // スナップ可能なラインを取得
    const lineGuideStops = getLineGuideStops(node, stageWidth, stageHeight);
    const itemBounds = getObjectSnappingEdges(node);
    
    // ガイドラインを計算
    const guides = getGuides(lineGuideStops, itemBounds);
    
    if (guides.length > 0) {
      // スナップを適用
      applySnap(node, guides);
      // ガイドラインを表示
      onGuideLinesChange(convertToGuideLines(guides));
    } else {
      onGuideLinesChange([]);
    }
  };

  const handleDragEnd = (elementId: string, e: any) => {
    if (!currentSlideId) return;
    
    // ガイドラインを非表示
    onGuideLinesChange([]);
    
    const node = e.target;
    updateElement(currentSlideId, elementId, (element) => {
      element.x = node.x();
      element.y = node.y();
    });
  };

  const handleTextDoubleClick = (element: TextElement, e: any) => {
    e.cancelBubble = true;
    const stage = e.target.getStage();
    const stageRect = stage.container().getBoundingClientRect();
    setEditingTextId(element.id);
    setEditingTextValue(element.text);
    
    // ツールバーの高さを考慮して位置を調整
    const toolbarHeight = 60;
    const margin = 20;
    let toolbarY = stageRect.top + element.y - toolbarHeight - margin;
    
    // 画面上部に出る場合は、テキストの下に配置
    if (toolbarY < 0) {
      toolbarY = stageRect.top + element.y + element.h + margin;
    }
    
    setEditingTextPosition({
      x: stageRect.left + element.x,
      y: toolbarY
    });
  };

  const handleShapeDoubleClick = (element: ShapeElement, e: any) => {
    e.cancelBubble = true;
    const stage = e.target.getStage();
    const stageRect = stage.container().getBoundingClientRect();
    setEditingShapeId(element.id);
    
    // ツールバーの高さを考慮して位置を調整
    const toolbarHeight = 60;
    const margin = 20;
    let toolbarY = stageRect.top + element.y - toolbarHeight - margin;
    
    // 画面上部に出る場合は、図形の下に配置
    if (toolbarY < 0) {
      toolbarY = stageRect.top + element.y + element.h + margin;
    }
    
    setEditingShapePosition({
      x: stageRect.left + element.x,
      y: toolbarY
    });
  };

  const renderElement = (element: Element) => {
    const baseProps = {
      id: element.id,
      name: 'draggable-element',
      x: element.x,
      y: element.y,
      width: element.w,
      height: element.h,
      rotation: element.rotation || 0,
      opacity: element.opacity || 1,
      draggable: !element.locked,
      onClick: (e: any) => handleElementClick(element.id, e),
      onTap: (e: any) => handleElementClick(element.id, e),
      onDragMove: (e: any) => handleDragMove(element.id, e),
      onDragEnd: (e: any) => handleDragEnd(element.id, e),
    };

    switch (element.type) {
      case 'shape': {
        const shape = element as ShapeElement;
        const fillColor = shape.fill?.color || '#cccccc';
        const strokeColor = shape.stroke?.color;
        const strokeWidth = shape.stroke?.width;

        if (shape.shape === 'rect') {
          return (
            <Rect
              {...baseProps}
              fill={fillColor}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              cornerRadius={shape.cornerRadius || 0}
              onDblClick={(e: any) => handleShapeDoubleClick(shape, e)}
              onDblTap={(e: any) => handleShapeDoubleClick(shape, e)}
            />
          );
        } else if (shape.shape === 'ellipse') {
          return (
            <Ellipse
              {...baseProps}
              radiusX={element.w / 2}
              radiusY={element.h / 2}
              fill={fillColor}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              onDblClick={(e: any) => handleShapeDoubleClick(shape, e)}
              onDblTap={(e: any) => handleShapeDoubleClick(shape, e)}
            />
          );
        } else if (shape.shape === 'triangle') {
          return (
            <RegularPolygon
              {...baseProps}
              sides={3}
              radius={Math.min(element.w, element.h) / 2}
              x={element.x + element.w / 2}
              y={element.y + element.h / 2}
              fill={fillColor}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              onDblClick={(e: any) => handleShapeDoubleClick(shape, e)}
              onDblTap={(e: any) => handleShapeDoubleClick(shape, e)}
            />
          );
        } else if (shape.shape === 'arrow') {
          // 矢印の先端サイズを固定値で計算
          const fixedPointerLength = 20;
          const fixedPointerWidth = Math.min(element.h * 0.8, 16);
          const lineLength = Math.max(fixedPointerLength + 10, element.w - fixedPointerLength);
          
          return (
            <Group
              {...baseProps}
              onClick={(e: any) => {
                e.cancelBubble = true;
                handleElementClick(element.id, e);
              }}
              onTap={(e: any) => {
                e.cancelBubble = true;
                handleElementClick(element.id, e);
              }}
              onDblClick={(e: any) => {
                e.cancelBubble = true;
                handleShapeDoubleClick(shape, e);
              }}
              onDblTap={(e: any) => {
                e.cancelBubble = true;
                handleShapeDoubleClick(shape, e);
              }}
            >
              {/* クリック判定用の透明な矩形 */}
              <Rect
                x={0}
                y={0}
                width={element.w}
                height={element.h}
                fill="transparent"
                listening={true}
              />
              {/* 実際の矢印 */}
              <Arrow
                x={0}
                y={0}
                points={[0, element.h / 2, lineLength, element.h / 2]}
                pointerLength={fixedPointerLength}
                pointerWidth={fixedPointerWidth}
                fill={fillColor}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                listening={false}
              />
            </Group>
          );
        } else if (shape.shape === 'line') {
          return (
            <Group
              {...baseProps}
              onClick={(e: any) => {
                e.cancelBubble = true;
                handleElementClick(element.id, e);
              }}
              onTap={(e: any) => {
                e.cancelBubble = true;
                handleElementClick(element.id, e);
              }}
              onDblClick={(e: any) => {
                e.cancelBubble = true;
                handleShapeDoubleClick(shape, e);
              }}
              onDblTap={(e: any) => {
                e.cancelBubble = true;
                handleShapeDoubleClick(shape, e);
              }}
            >
              {/* クリック判定用の透明な矩形 */}
              <Rect
                x={0}
                y={0}
                width={element.w}
                height={Math.max(element.h, 10)}
                fill="transparent"
                listening={true}
              />
              {/* 実際の線 */}
              <Line
                x={0}
                y={0}
                points={[0, element.h / 2, element.w, element.h / 2]}
                stroke={strokeColor || fillColor}
                strokeWidth={strokeWidth || 2}
                lineCap="round"
                listening={false}
              />
            </Group>
          );
        }
        break;
      }
      
      case 'text': {
        const textEl = element as TextElement;
        return (
          <Text
            key={`${textEl.id}-${textEl.text}-${textEl.font.size}-${textEl.font.family}-${textEl.font.color}`}
            {...baseProps}
            text={textEl.text}
            fontSize={textEl.font.size}
            fontFamily={textEl.font.family}
            fill={textEl.font.color || '#000000'}
            align={textEl.align || 'left'}
            fontWeight={textEl.font.weight || 400}
            width={element.w}
            height={element.h}
            wrap="word"
            verticalAlign="top"
            onDblClick={(e: any) => handleTextDoubleClick(textEl, e)}
            onDblTap={(e: any) => handleTextDoubleClick(textEl, e)}
          />
        );
      }
      
      default:
        return null;
    }
  };

  return (
    <>
      {sortedElements.map((element) => (
        <React.Fragment key={element.id}>
          {renderElement(element)}
        </React.Fragment>
      ))}
    </>
  );
};

export default LayerElements;