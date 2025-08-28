import React, { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Stage, Layer, Rect } from 'react-konva';
import { useAtomValue, useSetAtom } from 'jotai';
import { documentAtom, currentSlideIdAtom, selectionAtom, editingTextIdAtom, editingTextValueAtom, editingTextPositionAtom, editingShapeIdAtom, editingShapePositionAtom, inlineEditingTextIdAtom, inlineEditingElementAtom, inlineEditingPositionAtom, textDefaultsAtom, clipboardAtom, aspectRatioAtom, selectionBoxAtom, isDraggingSelectionAtom } from '../state/atoms';
import { updateElement, addElement } from '../domain/actions';
import LayerElements from './LayerElements';
import TransformerOverlay from './TransformerOverlay';
import TextToolbar from './TextToolbar';
import ShapeToolbar from './ShapeToolbar';
import InlineTextEditor from './InlineTextEditor';
import GuideLines, { type GuideLine } from './GuideLines';
import SelectionBox from './SelectionBox';
import { exportToPDF } from '../utils/pdfExport';
import { exportToPPTX } from '../utils/pptxExport';
import type { TextElement } from '../domain/models';

interface CanvasStageProps {
  containerWidth: number;
  containerHeight: number;
  onExportPDF?: () => void; // PDF出力コールバック
}

const CanvasStage = forwardRef<{ stageRef: React.RefObject<any> }, CanvasStageProps>(({ containerWidth, containerHeight, onExportPDF }, ref) => {
  const stageRef = useRef(null);

  // 外部からstageRefにアクセスできるようにする
  useImperativeHandle(ref, () => ({
    stageRef
  }));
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
  const aspectRatio = useAtomValue(aspectRatioAtom);
  const selectionBox = useAtomValue(selectionBoxAtom);
  const setSelectionBox = useSetAtom(selectionBoxAtom);
  const isDraggingSelection = useAtomValue(isDraggingSelectionAtom);
  const setIsDraggingSelection = useSetAtom(isDraggingSelectionAtom);
  
  const [guidelines, setGuidelines] = useState<GuideLine[]>([]);
  const [dragStartPosition, setDragStartPosition] = useState<{ x: number; y: number } | null>(null);

  // スライドサイズの計算
  const getSlideSize = () => {
    const baseWidth = 960; // 基準となるスライド幅
    const baseHeight = aspectRatio === '4:3' ? 720 : 540; // 4:3の場合720px、16:9の場合540px
    
    // コンテナに収まるようにスケール調整
    const scaleX = (containerWidth - 40) / baseWidth; // 余白20px×2
    const scaleY = (containerHeight - 40) / baseHeight; // 余白20px×2
    const scale = Math.min(scaleX, scaleY, 1); // 最大1倍まで
    
    return {
      width: baseWidth * scale,
      height: baseHeight * scale,
      scale: scale
    };
  };

  const slideSize = getSlideSize();

  const currentSlide = document?.slides.find(slide => slide.id === currentSlideId);

  // PDF出力機能
  const handleExportPDF = async () => {
    if (!stageRef.current) {
      alert('スライドが準備できていません');
      return;
    }

    try {
      const result = await exportToPDF(stageRef, {
        aspectRatio,
        quality: 0.9
      });
      alert(`PDFを出力しました: ${result.filename}`);
    } catch (error) {
      console.error('PDF export error:', error);
      alert(`PDF出力に失敗しました: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  // PDF出力コールバックを設定
  useEffect(() => {
    if (onExportPDF) {
      // 外部からPDF出力が呼ばれた場合
      onExportPDF();
    }
  }, [onExportPDF]);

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
      
      // 同じ位置に追加
      const newElement = {
        ...element,
        id: newId,
        x: element.x,
        y: element.y,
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
      // 常に選択をクリア（矩形選択は別途処理）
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

  const handleStageMouseDown = (e: any) => {
    // 編集モード中は矩形選択を無効化
    if (inlineEditingTextId || editingTextId || editingShapeId) {
      return;
    }

    // ステージ自体をクリックした場合のみドラッグ選択準備
    if (e.target === e.target.getStage()) {
      const pos = e.target.getStage().getPointerPosition();
      setDragStartPosition({ x: pos.x, y: pos.y });
    }
  };

  const handleStageMouseMove = (e: any) => {
    if (!dragStartPosition) return;

    const pos = e.target.getStage().getPointerPosition();
    const deltaX = Math.abs(pos.x - dragStartPosition.x);
    const deltaY = Math.abs(pos.y - dragStartPosition.y);
    
    // 移動量が5px以上の場合、ドラッグ選択開始
    if (!isDraggingSelection && (deltaX > 5 || deltaY > 5)) {
      setSelectionBox({
        startX: dragStartPosition.x,
        startY: dragStartPosition.y,
        endX: pos.x,
        endY: pos.y
      });
      setIsDraggingSelection(true);
    } else if (isDraggingSelection && selectionBox) {
      // ドラッグ選択中の場合は矩形を更新
      setSelectionBox({
        ...selectionBox,
        endX: pos.x,
        endY: pos.y
      });
    }
  };

  const handleStageMouseUp = (e: any) => {
    // ドラッグ選択が実行されていた場合の処理
    if (isDraggingSelection && selectionBox) {
      const { startX, startY, endX, endY } = selectionBox;
      
      // 矩形の正規化
      const minX = Math.min(startX, endX);
      const maxX = Math.max(startX, endX);
      const minY = Math.min(startY, endY);
      const maxY = Math.max(startY, endY);

      // 最小サイズのチェック（誤クリック防止）
      const width = maxX - minX;
      const height = maxY - minY;
      
      if (width > 5 && height > 5 && currentSlide) {
        // 矩形範囲内のオブジェクトを検索
        const selectedElements = currentSlide.elements.filter(element => {
          const elementRight = element.x + element.w;
          const elementBottom = element.y + element.h;
          
          // 完全に内包されている場合のみ選択
          return element.x >= minX && 
                 element.y >= minY && 
                 elementRight <= maxX && 
                 elementBottom <= maxY;
        });

        if (selectedElements.length > 0) {
          setSelection(selectedElements.map(el => el.id));
        }
      }
    }

    // 状態をクリア
    setSelectionBox(null);
    setIsDraggingSelection(false);
    setDragStartPosition(null);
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
    <div 
      className="canvas-container"
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: containerWidth,
        height: containerHeight,
        backgroundColor: '#f5f5f5',
        overflow: 'hidden'
      }}
    >
      <div
        style={{
          width: slideSize.width,
          height: slideSize.height,
          backgroundColor: 'white',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          border: '1px solid #ddd',
          position: 'relative'
        }}
      >
        <Stage
          ref={stageRef}
          width={slideSize.width}
          height={slideSize.height}
          onClick={handleStageClick}
          onTap={handleStageClick}
          onMouseDown={handleStageMouseDown}
          onMouseMove={handleStageMouseMove}
          onMouseUp={handleStageMouseUp}
        >
          {/* 白い背景レイヤー（PDF出力用） */}
          <Layer>
            <Rect
              x={0}
              y={0}
              width={slideSize.width}
              height={slideSize.height}
              fill="white"
              listening={false}
            />
          </Layer>
          <Layer>
            {currentSlide && (
              <LayerElements 
                elements={currentSlide.elements} 
                stageWidth={slideSize.width}
                stageHeight={slideSize.height}
                onGuideLinesChange={setGuidelines}
              />
            )}
          </Layer>
          <Layer>
            <GuideLines guides={guidelines} />
            <TransformerOverlay />
            <SelectionBox />
          </Layer>
        </Stage>
        
        {/* スライドの角にアスペクト比表示 */}
        <div
          style={{
            position: 'absolute',
            bottom: '8px',
            right: '8px',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            color: 'white',
            padding: '2px 6px',
            borderRadius: '3px',
            fontSize: '10px',
            pointerEvents: 'none'
          }}
        >
          {aspectRatio}
        </div>
      </div>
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
});

CanvasStage.displayName = 'CanvasStage';

export default CanvasStage;
export { exportToPDF, exportToPPTX };