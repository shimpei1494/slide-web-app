import React, { useState, useEffect } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { editingTextIdAtom, editingTextValueAtom, editingTextPositionAtom, currentSlideIdAtom, documentAtom, textDefaultsAtom } from '../state/atoms';
import { updateElement } from '../domain/actions';
import type { TextElement } from '../domain/models';

interface TextToolbarProps {
  onClose: () => void;
}

const TextToolbar: React.FC<TextToolbarProps> = ({ onClose }) => {
  const editingTextId = useAtomValue(editingTextIdAtom);
  const [textValue, setTextValue] = useAtom(editingTextValueAtom);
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
        // textValueはatomで管理されているので設定しない
        setFontSize(textElement.font.size);
        setFontFamily(textElement.font.family);
        setFontColor(textElement.font.color || '#000000');
        setFontWeight(textElement.font.weight || 400);
        setTextAlign(textElement.align || 'left');
      }
    }
  }, [editingTextId, currentSlideId, document]);

  const handleSave = () => {
    if (editingTextId && currentSlideId) {
      updateElement(currentSlideId, editingTextId, (element) => {
        const textEl = element as TextElement;
        textEl.text = textValue;
        textEl.font.size = fontSize;
        textEl.font.family = fontFamily;
        textEl.font.color = fontColor;
        textEl.font.weight = fontWeight;
        textEl.align = textAlign;
        
        // テキストのデフォルト設定を更新
        setTextDefaults({
          font: {
            family: fontFamily,
            size: fontSize,
            color: fontColor,
            weight: fontWeight
          },
          align: textAlign
        });
      });
    }
    onClose();
  };

  const handleCancel = () => {
    onClose();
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
      <input
        type="text"
        value={textValue}
        onChange={(e) => setTextValue(e.target.value)}
        placeholder="テキストを入力..."
        style={{
          border: '1px solid #ddd',
          borderRadius: '4px',
          padding: '6px 8px',
          minWidth: '200px',
          fontSize: '14px'
        }}
      />
      
      <select
        value={fontFamily}
        onChange={(e) => setFontFamily(e.target.value)}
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
        onChange={(e) => setFontSize(Number(e.target.value))}
        min="8"
        max="72"
        style={{ width: '60px', padding: '6px', border: '1px solid #ddd', borderRadius: '4px' }}
      />

      <input
        type="color"
        value={fontColor}
        onChange={(e) => setFontColor(e.target.value)}
        style={{ width: '40px', height: '32px', border: '1px solid #ddd', borderRadius: '4px' }}
      />

      <select
        value={fontWeight}
        onChange={(e) => setFontWeight(Number(e.target.value))}
        style={{ padding: '6px', border: '1px solid #ddd', borderRadius: '4px' }}
      >
        <option value={400}>Normal</option>
        <option value={700}>Bold</option>
      </select>

      <select
        value={textAlign}
        onChange={(e) => setTextAlign(e.target.value as 'left' | 'center' | 'right')}
        style={{ padding: '6px', border: '1px solid #ddd', borderRadius: '4px' }}
      >
        <option value="left">Left</option>
        <option value="center">Center</option>
        <option value="right">Right</option>
      </select>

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

export default TextToolbar;