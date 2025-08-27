import React, { useState, useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { editingShapeIdAtom, editingShapePositionAtom, currentSlideIdAtom, documentAtom, shapeDefaultsAtom } from '../state/atoms';
import { updateElement } from '../domain/actions';
import type { ShapeElement } from '../domain/models';

interface ShapeToolbarProps {
  onClose: () => void;
}

const ShapeToolbar: React.FC<ShapeToolbarProps> = ({ onClose }) => {
  const editingShapeId = useAtomValue(editingShapeIdAtom);
  const position = useAtomValue(editingShapePositionAtom);
  const currentSlideId = useAtomValue(currentSlideIdAtom);
  const document = useAtomValue(documentAtom);
  const setShapeDefaults = useSetAtom(shapeDefaultsAtom);
  
  const [fillColor, setFillColor] = useState('#3b82f6');
  const [strokeColor, setStrokeColor] = useState('#1e40af');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [cornerRadius, setCornerRadius] = useState(0);
  const [currentShape, setCurrentShape] = useState<string>('rect');

  useEffect(() => {
    if (editingShapeId && currentSlideId && document) {
      const slide = document.slides.find(s => s.id === currentSlideId);
      const shapeElement = slide?.elements.find(e => e.id === editingShapeId) as ShapeElement;
      if (shapeElement) {
        setFillColor(shapeElement.fill?.color || '#3b82f6');
        setStrokeColor(shapeElement.stroke?.color || '#1e40af');
        setStrokeWidth(shapeElement.stroke?.width || 2);
        setCornerRadius(shapeElement.cornerRadius || 0);
        setCurrentShape(shapeElement.shape);
      }
    }
  }, [editingShapeId, currentSlideId, document]);

  const handleSave = () => {
    if (editingShapeId && currentSlideId) {
      updateElement(currentSlideId, editingShapeId, (element) => {
        const shapeEl = element as ShapeElement;
        shapeEl.fill = { color: fillColor };
        shapeEl.stroke = { color: strokeColor, width: strokeWidth };
        if (shapeEl.shape === 'rect') {
          shapeEl.cornerRadius = cornerRadius;
        }
        
        // デフォルト設定を更新
        setShapeDefaults(prev => ({
          ...prev,
          [shapeEl.shape]: {
            fill: { color: fillColor },
            stroke: { color: strokeColor, width: strokeWidth },
            ...(shapeEl.shape === 'rect' ? { cornerRadius } : {})
          }
        }));
      });
    }
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  if (!position || !editingShapeId) return null;

  // 画面右端に出ないように調整
  const toolbarWidth = 500;
  const adjustedX = Math.min(position.x, window.innerWidth - toolbarWidth - 20);

  return (
    <div 
      style={{
        position: 'absolute',
        left: adjustedX,
        top: position.y,
        background: 'white',
        border: '1px solid #ccc',
        borderRadius: '8px',
        padding: '12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        zIndex: 1000,
        display: 'flex',
        gap: '8px',
        alignItems: 'center',
        fontSize: '14px',
        minWidth: '500px'
      }}
    >
      <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        塗りつぶし:
        <input
          type="color"
          value={fillColor}
          onChange={(e) => setFillColor(e.target.value)}
          style={{ width: '40px', height: '32px', border: '1px solid #ddd', borderRadius: '4px' }}
        />
      </label>
      
      <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        枠線色:
        <input
          type="color"
          value={strokeColor}
          onChange={(e) => setStrokeColor(e.target.value)}
          style={{ width: '40px', height: '32px', border: '1px solid #ddd', borderRadius: '4px' }}
        />
      </label>

      <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        枠線幅:
        <input
          type="number"
          value={strokeWidth}
          onChange={(e) => setStrokeWidth(Number(e.target.value))}
          min="0"
          max="10"
          style={{ width: '60px', padding: '6px', border: '1px solid #ddd', borderRadius: '4px' }}
        />
      </label>

      {currentShape === 'rect' && (
        <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          角丸:
          <input
            type="number"
            value={cornerRadius}
            onChange={(e) => setCornerRadius(Number(e.target.value))}
            min="0"
            max="50"
            style={{ width: '60px', padding: '6px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </label>
      )}

      {currentShape === 'line' && (
        <span style={{ fontSize: '12px', color: '#666' }}>
          線は色と太さのみ変更可能です
        </span>
      )}

      <button
        onClick={handleSave}
        style={{
          background: '#007bff',
          color: 'white',
          border: 'none',
          padding: '6px 12px',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        保存
      </button>
      
      <button
        onClick={handleCancel}
        style={{
          background: '#6c757d',
          color: 'white',
          border: 'none',
          padding: '6px 12px',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        キャンセル
      </button>
    </div>
  );
};

export default ShapeToolbar;