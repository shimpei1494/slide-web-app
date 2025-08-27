import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer } from 'react-konva';
import { useAtomValue, useSetAtom } from 'jotai';
import { documentAtom, currentSlideIdAtom, selectionAtom, editingTextIdAtom, editingTextValueAtom, editingTextPositionAtom, editingShapeIdAtom, editingShapePositionAtom, inlineEditingTextIdAtom, inlineEditingElementAtom, inlineEditingPositionAtom, textDefaultsAtom, clipboardAtom } from '../state/atoms';
import { updateElement, addElement } from '../domain/actions';
import LayerElements from './LayerElements';
import TransformerOverlay from './TransformerOverlay';
import TextToolbar from './TextToolbar';
import ShapeToolbar from './ShapeToolbar';
import InlineTextEditor from './InlineTextEditor';
import GuideLines, { type GuideLine } from './GuideLines';
import type { TextElement } from '../domain/models';

interface CanvasStageProps {
  width: number;
  height: number;
}

const CanvasStage: React.FC<CanvasStageProps> = ({ width, height }) => {
  const stageRef = useRef(null);
  const document = useAtomValue(documentAtom);
  const currentSlideId = useAtomValue(currentSlideIdAtom);
  const selection = useAtomValue(selectionAtom);
  const setSelection = useSetAtom(selectionAtom);
  const editingTextId = useAtomValue(editingTextIdAtom);
  const setEditingTextId = useSetAtom(editingTextIdAtom);
  const setEditingTextValue = useSetAtom(editingTextValueAtom);
  const setEditingTextPosition = useSetAtom(editingTextPositionAtom);
  const editingShapeId = useAtomValue(editingShapeIdAtom);
  const setEditingShapeId = useSetAtom(editingShapeIdAtom);
  const setEditingShapePosition = useSetAtom(editingShapePositionAtom);
  const inlineEditingTextId = useAtomValue(inlineEditingTextIdAtom);
  const inlineEditingElement = useAtomValue(inlineEditingElementAtom);
  const inlineEditingPosition = useAtomValue(inlineEditingPositionAtom);
  const setInlineEditingTextId = useSetAtom(inlineEditingTextIdAtom);
  const setInlineEditingElement = useSetAtom(inlineEditingElementAtom);
  const setInlineEditingPosition = useSetAtom(inlineEditingPositionAtom);
  const setTextDefaults = useSetAtom(textDefaultsAtom);
  const clipboard = useAtomValue(clipboardAtom);
  const setClipboard = useSetAtom(clipboardAtom);
  
  const [guidelines, setGuidelines] = useState<GuideLine[]>([]);

  const currentSlide = document?.slides.find(slide => slide.id === currentSlideId);

  // コピー機能
  const handleCopy = () => {
    if (!currentSlide || selection.length === 0) return;
    
    const selectedElements = currentSlide.elements.filter(element => 
      selection.includes(element.id)
    );
    setClipboard(selectedElements);
  };

  // ペースト機能
  const handlePaste = () => {
    if (!currentSlideId || clipboard.length === 0) return;
    
    const newIds: string[] = [];
    
    // 現在の最大z値を取得
    const maxZ = currentSlide?.elements.reduce((max, el) => Math.max(max, el.z), 0) || 0;
    
    clipboard.forEach((element, index) => {
      // 新しいIDを生成
      const newId = crypto.randomUUID();
      newIds.push(newId);
      
      // 位置を少しずらして追加
      const offset = (index + 1) * 20;
      const newElement = {
        ...element,
        id: newId,
        x: element.x + offset,
        y: element.y + offset,
        z: maxZ + index + 1 // 適切なz-indexを設定
      };
      
      addElement(currentSlideId, newElement);
    });
    
    // ペーストした要素を選択状態にする
    setSelection(newIds);
  };

  // キーボードイベントハンドラ
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // インライン編集中は無視
      if (inlineEditingTextId) return;
      
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'c') {
          e.preventDefault();
          handleCopy();
        } else if (e.key === 'v') {
          e.preventDefault();
          handlePaste();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selection, clipboard, currentSlideId, inlineEditingTextId]);

  const handleStageClick = (e: any) => {
    if (e.target === e.target.getStage()) {
      setSelection([]);
      // テキスト編集モードを終了
      if (editingTextId) {
        setEditingTextId(null);
        setEditingTextValue('');
        setEditingTextPosition(null);
      }
      // 図形編集モードを終了
      if (editingShapeId) {
        setEditingShapeId(null);
        setEditingShapePosition(null);
      }
      // インラインテキスト編集モードを終了
      if (inlineEditingTextId) {
        setInlineEditingTextId(null);
        setInlineEditingElement(null);
        setInlineEditingPosition(null);
      }
    }
  };

  const handleCloseTextEditor = () => {
    setEditingTextId(null);
    setEditingTextValue('');
    setEditingTextPosition(null);
  };

  const handleCloseShapeEditor = () => {
    setEditingShapeId(null);
    setEditingShapePosition(null);
  };

  const handleInlineTextSave = (newText: string, newHeight?: number) => {
    if (inlineEditingTextId && currentSlideId && inlineEditingElement) {
      updateElement(currentSlideId, inlineEditingTextId, (element) => {
        const textEl = element as TextElement;
        textEl.text = newText;
        
        // 高さが変更された場合は更新
        if (newHeight && newHeight > textEl.h) {
          textEl.h = Math.ceil(newHeight);
        }
        
        // テキストのデフォルト設定を更新（フォント情報のみ）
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
    // インライン編集を終了
    setInlineEditingTextId(null);
    setInlineEditingElement(null);
    setInlineEditingPosition(null);
    
    // TextToolbarも閉じる（オプション）
    // setEditingTextId(null);
    // setEditingTextValue('');
    // setEditingTextPosition(null);
  };

  const handleInlineTextCancel = () => {
    // インライン編集をキャンセル
    setInlineEditingTextId(null);
    setInlineEditingElement(null);
    setInlineEditingPosition(null);
    
    // TextToolbarも閉じる（オプション）
    // setEditingTextId(null);
    // setEditingTextValue('');
    // setEditingTextPosition(null);
  };

  return (
    <div className="canvas-container">
      <Stage
        ref={stageRef}
        width={width}
        height={height}
        onClick={handleStageClick}
        onTap={handleStageClick}
      >
        <Layer>
          {currentSlide && (
            <LayerElements 
              elements={currentSlide.elements} 
              stageWidth={width}
              stageHeight={height}
              onGuideLinesChange={setGuidelines}
            />
          )}
        </Layer>
        <Layer>
          <GuideLines guides={guidelines} />
          <TransformerOverlay />
        </Layer>
      </Stage>
      {editingTextId && (
        <TextToolbar onClose={handleCloseTextEditor} />
      )}
      {editingShapeId && (
        <ShapeToolbar onClose={handleCloseShapeEditor} />
      )}
      {inlineEditingTextId && inlineEditingElement && inlineEditingPosition && (
        <InlineTextEditor 
          element={inlineEditingElement}
          position={inlineEditingPosition}
          onSave={handleInlineTextSave}
          onCancel={handleInlineTextCancel}
        />
      )}
    </div>
  );
};

export default CanvasStage;