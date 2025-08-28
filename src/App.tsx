import { useEffect, useState, useRef } from 'react';
import { useSetAtom, useAtom, useAtomValue } from 'jotai';
import { nanoid } from 'nanoid';
import { documentAtom, currentSlideIdAtom, selectionAtom, shapeDefaultsAtom, textDefaultsAtom, aspectRatioAtom } from './state/atoms';
import { addElement, undo, redo } from './domain/actions';
import { useHotkeys } from './hooks/useHotkeys';
import CanvasStage, { exportToPDF } from './components/CanvasStage';
import { exportToPPTX } from './utils/pptxExport';
import HelpModal from './components/HelpModal';
import type { Document, ShapeElement, TextElement } from './domain/models';
import './App.css';

function App() {
  const document = useAtomValue(documentAtom);
  const setDocument = useSetAtom(documentAtom);
  const [currentSlideId, setCurrentSlideId] = useAtom(currentSlideIdAtom);
  const setSelection = useSetAtom(selectionAtom);
  const selection = useAtomValue(selectionAtom);
  const shapeDefaults = useAtomValue(shapeDefaultsAtom);
  const textDefaults = useAtomValue(textDefaultsAtom);
  const [aspectRatio, setAspectRatio] = useAtom(aspectRatioAtom);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const canvasStageRef = useRef<any>(null);
  
  useHotkeys();

  // スタイル定数
  const buttonStyle = {
    backgroundColor: '#ffffff',
    color: '#333',
    border: '1px solid #ddd',
    padding: '8px 14px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '500',
    transition: 'all 0.2s ease',
    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
  };

  const actionButtonStyle = {
    backgroundColor: '#f8f9fa',
    color: '#495057',
    border: '1px solid #dee2e6',
    padding: '8px 14px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '500',
    transition: 'all 0.2s ease',
  };

  const aspectButtonStyle = {
    border: '1px solid #ddd',
    padding: '6px 14px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '600',
    transition: 'all 0.2s ease',
    minWidth: '50px',
  };

  const exportButtonStyle = {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    boxShadow: '0 2px 4px rgba(220,53,69,0.3)',
    transition: 'all 0.2s ease',
  };

  const helpButtonStyle = {
    backgroundColor: '#17a2b8',
    color: 'white',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    boxShadow: '0 2px 4px rgba(23,162,184,0.3)',
    transition: 'all 0.2s ease',
  };

  useEffect(() => {
    const slideId = nanoid();
    const initialDocument: Document = {
      id: nanoid(),
      title: 'New Presentation',
      width: 1920,
      height: 1080,
      slides: [
        {
          id: slideId,
          name: 'Slide 1',
          elements: [],
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setDocument(initialDocument);
    setCurrentSlideId(slideId);
  }, [setDocument, setCurrentSlideId]);

  const addRectangle = () => {
    if (!currentSlideId) return;
    
    const defaults = shapeDefaults.rect;
    const rectangle: ShapeElement = {
      id: nanoid(),
      type: 'shape',
      shape: 'rect',
      x: 100,
      y: 100,
      w: 200,
      h: 150,
      z: Date.now(),
      fill: defaults.fill,
      stroke: defaults.stroke,
      cornerRadius: defaults.cornerRadius,
    };

    addElement(currentSlideId, rectangle);
  };

  const addText = () => {
    if (!currentSlideId) return;
    
    const textElement: TextElement = {
      id: nanoid(),
      type: 'text',
      text: 'Sample Text',
      x: 300,
      y: 300,
      w: 300,
      h: 100,
      z: Date.now(),
      font: textDefaults.font,
      align: textDefaults.align,
    };

    addElement(currentSlideId, textElement);
  };

  const addCircle = () => {
    if (!currentSlideId) return;
    
    const defaults = shapeDefaults.ellipse;
    const circle: ShapeElement = {
      id: nanoid(),
      type: 'shape',
      shape: 'ellipse',
      x: 500,
      y: 200,
      w: 150,
      h: 150,
      z: Date.now(),
      fill: defaults.fill,
      stroke: defaults.stroke,
    };

    addElement(currentSlideId, circle);
  };

  const addTriangle = () => {
    if (!currentSlideId) return;
    
    const defaults = shapeDefaults.triangle;
    const triangle: ShapeElement = {
      id: nanoid(),
      type: 'shape',
      shape: 'triangle',
      x: 400,
      y: 300,
      w: 120,
      h: 100,
      z: Date.now(),
      fill: defaults.fill,
      stroke: defaults.stroke,
    };

    addElement(currentSlideId, triangle);
  };

  const addArrow = () => {
    if (!currentSlideId) return;
    
    const defaults = shapeDefaults.arrow;
    const arrow: ShapeElement = {
      id: nanoid(),
      type: 'shape',
      shape: 'arrow',
      x: 250,
      y: 400,
      w: 200,
      h: 80,
      z: Date.now(),
      fill: defaults.fill,
      stroke: defaults.stroke,
    };

    addElement(currentSlideId, arrow);
  };

  const addLine = () => {
    if (!currentSlideId) return;
    
    const defaults = shapeDefaults.line;
    const line: ShapeElement = {
      id: nanoid(),
      type: 'shape',
      shape: 'line',
      x: 600,
      y: 350,
      w: 150,
      h: 3,
      z: Date.now(),
      fill: defaults.fill,
      stroke: defaults.stroke,
    };

    addElement(currentSlideId, line);
  };

  const clearSelection = () => {
    setSelection([]);
  };

  const handleExportPDF = async () => {
    if (!canvasStageRef.current?.stageRef?.current) {
      alert('スライドが準備できていません');
      return;
    }

    try {
      const result = await exportToPDF(canvasStageRef.current.stageRef, {
        aspectRatio,
        quality: 0.9
      });
      alert(`PDFを出力しました: ${result.filename}`);
    } catch (error) {
      console.error('PDF export error:', error);
      alert(`PDF出力に失敗しました: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleExportPPTX = async () => {
    if (!document || !currentSlideId) {
      alert('ドキュメントまたはスライドが準備できていません');
      return;
    }

    try {
      const result = await exportToPPTX(document, currentSlideId, {
        aspectRatio,
        quality: 0.9
      });
      alert(`PPTXを出力しました: ${result.filename}`);
    } catch (error) {
      console.error('PPTX export error:', error);
      alert(`PPTX出力に失敗しました: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* ヘッダー - アプリタイトル */}
      <div style={{ 
        padding: '12px 20px',
        backgroundColor: '#2c3e50',
        borderBottom: '2px solid #34495e',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          fontSize: '24px',
          fontWeight: '700',
          color: '#ecf0f1',
          letterSpacing: '0.5px',
          textShadow: '0 1px 2px rgba(0,0,0,0.3)'
        }}>
          ⚡ SlideForge Pro
        </div>
        <div style={{
          fontSize: '12px',
          color: '#95a5a6',
          fontWeight: '500'
        }}>
          プロフェッショナル スライド エディター
        </div>
      </div>

      {/* ツールバー - 2段構成 */}
      <div style={{ 
        borderBottom: '1px solid #ccc', 
        backgroundColor: '#fafafa',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        {/* 1段目: オブジェクト作成とアクション */}
        <div style={{ 
          padding: '12px 16px 8px 16px', 
          display: 'flex', 
          gap: '12px', 
          alignItems: 'center',
          borderBottom: '1px solid #eee'
        }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', fontWeight: '600', color: '#333', marginRight: '8px' }}>オブジェクト:</span>
            <button onClick={addRectangle} style={buttonStyle}>📦 四角形</button>
            <button onClick={addCircle} style={buttonStyle}>⭕ 円</button>
            <button onClick={addTriangle} style={buttonStyle}>🔺 三角形</button>
            <button onClick={addArrow} style={buttonStyle}>➡️ 矢印</button>
            <button onClick={addLine} style={buttonStyle}>📏 線</button>
            <button onClick={addText} style={buttonStyle}>📝 テキスト</button>
          </div>
          
          <div style={{ width: '2px', height: '30px', backgroundColor: '#ddd', margin: '0 8px' }} />
          
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', fontWeight: '600', color: '#333', marginRight: '8px' }}>アクション:</span>
            <button onClick={undo} style={actionButtonStyle}>↶ 元に戻す</button>
            <button onClick={redo} style={actionButtonStyle}>↷ やり直し</button>
            <button 
              onClick={clearSelection}
              disabled={selection.length === 0}
              style={{
                ...actionButtonStyle,
                opacity: selection.length === 0 ? 0.5 : 1,
                cursor: selection.length === 0 ? 'not-allowed' : 'pointer'
              }}
            >
              ❌ 選択解除 ({selection.length})
            </button>
          </div>
        </div>

        {/* 2段目: アスペクト比、PDF出力、ヘルプ */}
        <div style={{ 
          padding: '8px 16px 12px 16px', 
          display: 'flex', 
          gap: '16px', 
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>アスペクト比:</span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button 
                onClick={() => setAspectRatio('4:3')}
                style={{
                  ...aspectButtonStyle,
                  backgroundColor: aspectRatio === '4:3' ? '#007bff' : '#f8f9fa',
                  color: aspectRatio === '4:3' ? 'white' : '#333',
                  borderColor: aspectRatio === '4:3' ? '#007bff' : '#ddd'
                }}
              >
                4:3
              </button>
              <button 
                onClick={() => setAspectRatio('16:9')}
                style={{
                  ...aspectButtonStyle,
                  backgroundColor: aspectRatio === '16:9' ? '#007bff' : '#f8f9fa',
                  color: aspectRatio === '16:9' ? 'white' : '#333',
                  borderColor: aspectRatio === '16:9' ? '#007bff' : '#ddd'
                }}
              >
                16:9
              </button>
            </div>
          </div>
          
          <div style={{ width: '2px', height: '30px', backgroundColor: '#ddd', margin: '0 8px' }} />
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button 
              onClick={handleExportPDF}
              style={exportButtonStyle}
            >
              📄 PDF出力
            </button>
            <button 
              onClick={handleExportPPTX}
              style={{
                ...exportButtonStyle,
                backgroundColor: '#28a745',
                boxShadow: '0 2px 4px rgba(40,167,69,0.3)',
              }}
              title="編集可能なPowerPoint形式で出力します（表示は若干異なる場合があります）"
            >
              📊 PPTX出力
            </button>
            <button 
              onClick={() => setIsHelpModalOpen(true)}
              style={helpButtonStyle}
            >
              ❓ 使い方
            </button>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <CanvasStage ref={canvasStageRef} containerWidth={1200} containerHeight={800} />
      </div>
      <HelpModal 
        isOpen={isHelpModalOpen} 
        onClose={() => setIsHelpModalOpen(false)} 
      />
    </div>
  );
}

export default App;
