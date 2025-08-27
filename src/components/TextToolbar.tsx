import React, { useState, useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { editingTextIdAtom, editingTextPositionAtom, currentSlideIdAtom, documentAtom, textDefaultsAtom } from '../state/atoms';
import { updateElement, bringToFront, sendToBack, bringForward, sendBackward } from '../domain/actions';
import type { TextElement } from '../domain/models';

interface TextToolbarProps {
  onClose?: () => void; // オプションにして警告を回避
}

const TextToolbar: React.FC<TextToolbarProps> = ({ onClose: _onClose }) => {
  const editingTextId = useAtomValue(editingTextIdAtom);
  const position = useAtomValue(editingTextPositionAtom);
  const currentSlideId = useAtomValue(currentSlideIdAtom);
  const document = useAtomValue(documentAtom);
  const setTextDefaults = useSetAtom(textDefaultsAtom);
  
  const [fontSize, setFontSize] = useState(16);
  const [fontFamily, setFontFamily] = useState('Arial');
  const [fontColor, setFontColor] = useState('#000000');
  const [fontWeight, setFontWeight] = useState(400);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('left');

  useEffect(() => {
    if (editingTextId && currentSlideId && document) {
      const slide = document.slides.find(s => s.id === currentSlideId);
      const textElement = slide?.elements.find(e => e.id === editingTextId) as TextElement;
      if (textElement) {
        setFontSize(textElement.font.size);
        setFontFamily(textElement.font.family);
        setFontColor(textElement.font.color || '#000000');
        setFontWeight(textElement.font.weight || 400);
        setTextAlign(textElement.align || 'left');
      }
    }
  }, [editingTextId, currentSlideId, document]);

  const updateTextElement = (updates: Partial<{ fontSize: number; fontFamily: string; fontColor: string; fontWeight: number; textAlign: 'left' | 'center' | 'right' }>) => {
    if (editingTextId && currentSlideId) {
      updateElement(currentSlideId, editingTextId, (element) => {
        const textEl = element as TextElement;
        
        if (updates.fontSize !== undefined) {
          textEl.font.size = updates.fontSize;
        }
        if (updates.fontFamily !== undefined) {
          textEl.font.family = updates.fontFamily;
        }
        if (updates.fontColor !== undefined) {
          textEl.font.color = updates.fontColor;
        }
        if (updates.fontWeight !== undefined) {
          textEl.font.weight = updates.fontWeight;
        }
        if (updates.textAlign !== undefined) {
          textEl.align = updates.textAlign;
        }
        
        // テキストのデフォルト設定を更新
        setTextDefaults({
          font: {
            family: textEl.font.family,
            size: textEl.font.size,
            color: textEl.font.color || '#000000',
            weight: textEl.font.weight || 400
          },
          align: textEl.align || 'left'
        });
      });
    }
  };

  if (!position || !editingTextId) return null;

  // 画面右端に出ないように調整
  const toolbarWidth = 600;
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
        minWidth: '600px'
      }}
    >
      <select
        value={fontFamily}
        onChange={(e) => {
          setFontFamily(e.target.value);
          updateTextElement({ fontFamily: e.target.value });
        }}
        style={{ padding: '6px', border: '1px solid #ddd', borderRadius: '4px' }}
      >
        <option value="Arial">Arial</option>
        <option value="Helvetica">Helvetica</option>
        <option value="Times New Roman">Times New Roman</option>
        <option value="Georgia">Georgia</option>
        <option value="Verdana">Verdana</option>
      </select>

      <input
        type="number"
        value={fontSize}
        onChange={(e) => {
          const newSize = Number(e.target.value);
          setFontSize(newSize);
          updateTextElement({ fontSize: newSize });
        }}
        min="8"
        max="72"
        style={{ width: '60px', padding: '6px', border: '1px solid #ddd', borderRadius: '4px' }}
      />

      <input
        type="color"
        value={fontColor}
        onChange={(e) => {
          setFontColor(e.target.value);
          updateTextElement({ fontColor: e.target.value });
        }}
        style={{ width: '40px', height: '32px', border: '1px solid #ddd', borderRadius: '4px' }}
      />

      <select
        value={fontWeight}
        onChange={(e) => {
          const newWeight = Number(e.target.value);
          setFontWeight(newWeight);
          updateTextElement({ fontWeight: newWeight });
        }}
        style={{ padding: '6px', border: '1px solid #ddd', borderRadius: '4px' }}
      >
        <option value={400}>Normal</option>
        <option value={700}>Bold</option>
      </select>

      <select
        value={textAlign}
        onChange={(e) => {
          const newAlign = e.target.value as 'left' | 'center' | 'right';
          setTextAlign(newAlign);
          updateTextElement({ textAlign: newAlign });
        }}
        style={{ padding: '6px', border: '1px solid #ddd', borderRadius: '4px' }}
      >
        <option value="left">Left</option>
        <option value="center">Center</option>
        <option value="right">Right</option>
      </select>

      <div style={{ borderLeft: '1px solid #ddd', paddingLeft: '8px', marginLeft: '8px' }}>
        <span style={{ fontSize: '12px', color: '#666', marginRight: '8px' }}>レイヤー:</span>
        <button
          onClick={() => currentSlideId && editingTextId && bringToFront(currentSlideId, editingTextId)}
          style={{
            background: '#f8f9fa',
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '4px 8px',
            fontSize: '12px',
            cursor: 'pointer',
            marginRight: '2px'
          }}
          title="最前面に移動"
        >
          最前面
        </button>
        <button
          onClick={() => currentSlideId && editingTextId && bringForward(currentSlideId, editingTextId)}
          style={{
            background: '#f8f9fa',
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '4px 8px',
            fontSize: '12px',
            cursor: 'pointer',
            marginRight: '2px'
          }}
          title="前面に移動"
        >
          前面
        </button>
        <button
          onClick={() => currentSlideId && editingTextId && sendBackward(currentSlideId, editingTextId)}
          style={{
            background: '#f8f9fa',
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '4px 8px',
            fontSize: '12px',
            cursor: 'pointer',
            marginRight: '2px'
          }}
          title="背面に移動"
        >
          背面
        </button>
        <button
          onClick={() => currentSlideId && editingTextId && sendToBack(currentSlideId, editingTextId)}
          style={{
            background: '#f8f9fa',
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '4px 8px',
            fontSize: '12px',
            cursor: 'pointer'
          }}
          title="最背面に移動"
        >
          最背面
        </button>
      </div>
    </div>
  );
};

export default TextToolbar;