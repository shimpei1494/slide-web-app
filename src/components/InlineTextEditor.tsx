import React, { useEffect, useRef, useState } from 'react';
import type { TextElement } from '../domain/models';

interface InlineTextEditorProps {
  element: TextElement;
  position: { x: number; y: number; width: number; height: number };
  onSave: (newText: string, newHeight?: number) => void;
  onCancel: () => void;
}

const InlineTextEditor: React.FC<InlineTextEditorProps> = ({
  element,
  position,
  onSave,
  onCancel
}) => {
  const [text, setText] = useState(element.text);
  const [currentHeight, setCurrentHeight] = useState(position.height);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // 自動フォーカスと全選択
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      // Ctrl+Enterで保存
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      // Escapeでキャンセル
      e.preventDefault();
      onCancel();
    }
    // 通常のEnterは改行として処理される（preventDefaultしない）
  };

  const handleSave = () => {
    // 高さが元のサイズより大きくなった場合は新しい高さを渡す
    const newHeightInStage = currentHeight / (position.height / element.h);
    onSave(text, newHeightInStage > element.h ? newHeightInStage : undefined);
  };

  const handleBlur = () => {
    // フォーカスが外れたら保存
    handleSave();
  };

  // テキストボックスのスタイルをKonvaのTextに完全に合わせる
  const scaledFontSize = element.font.size * (position.width / element.w);
  // KonvaのTextと同じ行間に調整する
  const lineHeight = element.font.lineHeight || 1;
  
  const textStyle: React.CSSProperties = {
    position: 'absolute',
    left: position.x - 1, // border分を調整
    top: position.y - 1,  // border分を調整
    width: position.width + 2, // border分を調整
    minHeight: currentHeight + 2, // border分を調整
    fontSize: scaledFontSize,
    fontFamily: element.font.family,
    fontWeight: element.font.weight || 400,
    color: element.font.color || '#000000',
    textAlign: element.align || 'left',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    border: '1px solid #007bff',
    borderRadius: '1px',
    padding: '0px',
    margin: '0px',
    resize: 'none',
    outline: 'none',
    overflow: 'hidden',
    lineHeight: lineHeight.toString(),
    zIndex: 1001,
    boxSizing: 'border-box',
    transform: 'none',
    verticalAlign: 'top'
  };

  // テキストの長さに応じて高さを自動調整
  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    
    // 高さの自動調整（行間を考慮）
    const textarea = e.target;
    textarea.style.height = 'auto';
    
    // Konvaと同じ行間計算を使用
    const lines = e.target.value.split('\n').length;
    const lineHeightPx = scaledFontSize * lineHeight;
    const calculatedHeight = lines * lineHeightPx;
    const minHeight = position.height;
    
    // scrollHeightは使わずに計算値を優先（Konvaとの一貫性のため）
    const newHeight = Math.max(minHeight, calculatedHeight);
    textarea.style.height = `${newHeight}px`;
    
    // 現在の高さを状態に保存
    setCurrentHeight(newHeight);
  };

  return (
    <textarea
      ref={inputRef}
      value={text}
      onChange={handleInput}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      style={textStyle}
      spellCheck={false}
      autoComplete="off"
      placeholder="テキストを入力... (Ctrl+Enterで確定、Escapeでキャンセル)"
      title="Enter: 改行, Ctrl+Enter: 確定, Escape: キャンセル"
    />
  );
};

export default InlineTextEditor;