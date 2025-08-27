import React, { useEffect, useRef, useState } from 'react';
import type { TextElement } from '../domain/models';

interface InlineTextEditorProps {
  element: TextElement;
  position: { x: number; y: number; width: number; height: number };
  onSave: (newText: string) => void;
  onCancel: () => void;
}

const InlineTextEditor: React.FC<InlineTextEditorProps> = ({
  element,
  position,
  onSave,
  onCancel
}) => {
  const [text, setText] = useState(element.text);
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
    onSave(text);
  };

  const handleBlur = () => {
    // フォーカスが外れたら保存
    handleSave();
  };

  // テキストボックスのスタイルをKonvaのTextに完全に合わせる
  const textStyle: React.CSSProperties = {
    position: 'absolute',
    left: position.x,
    top: position.y,
    width: position.width,
    minHeight: position.height,
    fontSize: element.font.size * (position.width / element.w), // スケール調整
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
    lineHeight: '1.2',
    zIndex: 1001,
    boxSizing: 'border-box',
    transform: 'none'
  };

  // テキストの長さに応じて高さを自動調整
  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    
    // 高さの自動調整（スケール考慮）
    const textarea = e.target;
    textarea.style.height = 'auto';
    const minHeight = position.height;
    textarea.style.height = `${Math.max(minHeight, textarea.scrollHeight)}px`;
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