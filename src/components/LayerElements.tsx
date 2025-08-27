import React from 'react';
import { Rect, Ellipse, Text } from 'react-konva';
import { useSetAtom, useAtomValue } from 'jotai';
import { selectionAtom, currentSlideIdAtom } from '../state/atoms';
import { updateElement } from '../domain/actions';
import type { Element, ShapeElement, TextElement } from '../domain/models';

interface LayerElementsProps {
  elements: Element[];
}

const LayerElements: React.FC<LayerElementsProps> = ({ elements }) => {
  const setSelection = useSetAtom(selectionAtom);
  const currentSlideId = useAtomValue(currentSlideIdAtom);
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

  const handleDragEnd = (elementId: string, e: any) => {
    if (!currentSlideId) return;
    
    const node = e.target;
    updateElement(currentSlideId, elementId, (element) => {
      element.x = node.x();
      element.y = node.y();
    });
  };

  const renderElement = (element: Element) => {
    const baseProps = {
      id: element.id,
      x: element.x,
      y: element.y,
      width: element.w,
      height: element.h,
      rotation: element.rotation || 0,
      opacity: element.opacity || 1,
      draggable: !element.locked,
      onClick: (e: any) => handleElementClick(element.id, e),
      onTap: (e: any) => handleElementClick(element.id, e),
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
            />
          );
        }
        break;
      }
      
      case 'text': {
        const textEl = element as TextElement;
        return (
          <Text
            {...baseProps}
            text={textEl.text}
            fontSize={textEl.font.size}
            fontFamily={textEl.font.family}
            fill={textEl.font.color || '#000000'}
            align={textEl.align || 'left'}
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