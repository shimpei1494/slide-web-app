import pptxgen from 'pptxgenjs';
import type { Document, Element, ShapeElement, TextElement } from '../domain/models';

export interface PPTXExportOptions {
  aspectRatio: '4:3' | '16:9';
  quality?: number;
}

export interface PPTXExportResult {
  filename: string;
  success: boolean;
}

// より正確なスケール変換（ブラウザの実際のスライドサイズに基づく）
const BROWSER_SLIDE_WIDTH = 960; // CanvasStage.tsxの基準幅
const BROWSER_SLIDE_HEIGHT_16_9 = 540;
const BROWSER_SLIDE_HEIGHT_4_3 = 720;

// px を inch に変換（より正確な比率計算）
const pxToInch = (px: number, aspectRatio: '4:3' | '16:9'): number => {
  const browserHeight = aspectRatio === '4:3' ? BROWSER_SLIDE_HEIGHT_4_3 : BROWSER_SLIDE_HEIGHT_16_9;
  const slideSize = getSlideSize(aspectRatio);
  
  // ブラウザスライドサイズに対するPowerPointサイズの比率で変換
  const scaleX = slideSize.width / (BROWSER_SLIDE_WIDTH / 96);
  const scaleY = slideSize.height / (browserHeight / 96);
  
  return (px / 96) * Math.min(scaleX, scaleY);
};

// PowerPointの標準サイズ（より正確なサイズ）
const getSlideSize = (aspectRatio: '4:3' | '16:9') => {
  if (aspectRatio === '4:3') {
    return { width: 10, height: 7.5 }; // PowerPoint標準 4:3
  } else {
    return { width: 13.333, height: 7.5 }; // PowerPoint標準 16:9（より正確）
  }
};

// 色の変換 (hex → PowerPoint形式) - 型安全性向上
const convertColor = (color: string | { color?: string } | undefined): string => {
  if (!color) {
    return '000000'; // デフォルト色（黒）
  }
  
  let colorStr: string;
  if (typeof color === 'object') {
    colorStr = color.color || '000000';
  } else if (typeof color === 'string') {
    colorStr = color;
  } else {
    return '000000'; // デフォルト色（黒）
  }
  
  if (colorStr.startsWith('#')) {
    return colorStr.substring(1); // # を削除
  }
  return colorStr;
};

// 図形タイプの変換（より正確なマッピング）
const convertShapeType = (shape: string): string => {
  switch (shape) {
    case 'rect':
      return 'rect';
    case 'ellipse':
      return 'ellipse';
    case 'triangle':
      return 'triangle';
    case 'arrow':
      return 'rightArrow'; // PowerPointの右矢印
    case 'line':
      return 'line';
    default:
      return 'rect';
  }
};

// Web Safe フォントマッピング
const getWebSafeFont = (fontFamily: string): string => {
  const fontMap: Record<string, string> = {
    'Arial': 'Arial',
    'Helvetica': 'Arial', // Helvetica → Arial
    'Times New Roman': 'Times New Roman',
    'Times': 'Times New Roman',
    'Courier New': 'Courier New',
    'Courier': 'Courier New',
    'Verdana': 'Verdana',
    'Georgia': 'Georgia',
    'system-ui': 'Segoe UI', // システムフォント → Segoe UI
    'sans-serif': 'Arial',
    'serif': 'Times New Roman',
    'monospace': 'Courier New'
  };
  
  return fontMap[fontFamily] || 'Arial';
};

// テキスト要素をPPTXに変換（改良版）
const convertTextElement = (element: TextElement, slide: any, _slideSize: { width: number, height: number }, aspectRatio: '4:3' | '16:9') => {
  const x = pxToInch(element.x, aspectRatio);
  const y = pxToInch(element.y, aspectRatio);
  const w = pxToInch(element.w, aspectRatio);
  const h = pxToInch(element.h, aspectRatio);

  // フォントサイズの調整（ブラウザとPowerPointの差異を補正）
  const adjustedFontSize = Math.round((element.font.size || 16) * 0.75); // PowerPointは若干大きく表示される傾向

  slide.addText(element.text || 'Sample Text', {
    x: x,
    y: y,
    w: w,
    h: h,
    fontSize: Math.max(8, adjustedFontSize), // 最小8pt
    color: convertColor(element.font.color),
    fontFace: getWebSafeFont(element.font.family || 'Arial'),
    bold: (element.font.weight || 400) >= 600, // 600以上を太字とする（型安全）
    align: element.align || 'left',
    valign: 'top',
    margin: 0, // マージンを0に設定
    autoFit: false // 自動サイズ調整を無効
  });
};

// 図形要素をPPTXに変換（改良版）
const convertShapeElement = (element: ShapeElement, slide: any, _slideSize: { width: number, height: number }, aspectRatio: '4:3' | '16:9') => {
  const x = pxToInch(element.x, aspectRatio);
  const y = pxToInch(element.y, aspectRatio);
  const w = pxToInch(element.w, aspectRatio);
  const h = pxToInch(element.h, aspectRatio);

  if (element.shape === 'line') {
    // 線の場合：より正確な線の描画
    const strokeWidth = element.stroke && typeof element.stroke === 'object' && element.stroke.width 
      ? element.stroke.width 
      : 2;
    
    slide.addShape('line', {
      x: x,
      y: y + h / 2, // 線の中央に配置
      w: w,
      h: 0,
      line: {
        color: convertColor(element.stroke),
        width: Math.max(0.5, strokeWidth * 0.75) // 線の太さを調整
      }
    });
  } else if (element.shape === 'arrow') {
    // PowerPointの標準細い矢印（線ベースの矢印）を使用
    const strokeColor = convertColor(element.stroke);
    const strokeWidth = element.stroke && typeof element.stroke === 'object' && element.stroke.width 
      ? element.stroke.width 
      : 2;
    
    // PowerPointの線ベース矢印を使用
    slide.addShape('line', {
      x: x,
      y: y + h / 2, // 線の中央に配置
      w: w,
      h: 0,
      line: {
        color: strokeColor,
        width: Math.max(0.5, strokeWidth * 0.75),
        // 矢印先端を追加（PowerPoint標準）
        endArrowType: 'triangle', // 矢印先端の形状
        endArrowSize: 'med' // 矢印先端のサイズ（sm, med, lg）
      }
    });
  } else {
    // その他の図形
    const shapeOptions: any = {
      x: x,
      y: y,
      w: w,
      h: h,
      fill: convertColor(element.fill),
      line: {
        color: convertColor(element.stroke),
        width: 1
      }
    };

    // 角丸の設定（より正確な変換）
    if (element.shape === 'rect' && element.cornerRadius) {
      const radiusRatio = Math.min(element.cornerRadius / Math.min(element.w, element.h), 0.5);
      shapeOptions.rectRadius = radiusRatio;
    }

    slide.addShape(convertShapeType(element.shape), shapeOptions);
  }
};

// 要素をPPTXに変換（アスペクト比対応）
const convertElement = (element: Element, slide: any, slideSize: { width: number, height: number }, aspectRatio: '4:3' | '16:9') => {
  switch (element.type) {
    case 'text':
      convertTextElement(element as TextElement, slide, slideSize, aspectRatio);
      break;
    case 'shape':
      convertShapeElement(element as ShapeElement, slide, slideSize, aspectRatio);
      break;
  }
};

// メインのPPTX出力関数
export const exportToPPTX = async (
  document: Document,
  slideId: string,
  options: PPTXExportOptions = { aspectRatio: '16:9' }
): Promise<PPTXExportResult> => {
  try {
    if (!document || !slideId) {
      throw new Error('ドキュメントまたはスライドIDが無効です');
    }

    const targetSlide = document.slides.find(slide => slide.id === slideId);
    if (!targetSlide) {
      throw new Error('指定されたスライドが見つかりません');
    }

    // PowerPointプレゼンテーションを作成
    const pres = new pptxgen();
    
    // スライドサイズを設定
    const slideSize = getSlideSize(options.aspectRatio);
    pres.defineLayout({
      name: 'CUSTOM_LAYOUT',
      width: slideSize.width,
      height: slideSize.height
    });
    pres.layout = 'CUSTOM_LAYOUT';

    // スライドを追加
    const slide = pres.addSlide();

    // 背景を白に設定
    slide.background = { color: 'FFFFFF' };

    // 各要素をPPTXに変換（改良版）
    if (targetSlide.elements && targetSlide.elements.length > 0) {
      // z-index順にソート
      const sortedElements = [...targetSlide.elements].sort((a, b) => a.z - b.z);
      
      sortedElements.forEach(element => {
        try {
          convertElement(element, slide, slideSize, options.aspectRatio);
        } catch (error) {
          console.warn(`要素の変換に失敗しました (ID: ${element.id}):`, error);
          // エラーが発生しても他の要素の処理を続行
        }
      });
    }

    // ファイル名を生成
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
    const filename = `slide-${timestamp}.pptx`;

    // PPTXファイルをダウンロード
    await pres.writeFile({ fileName: filename });

    return {
      filename,
      success: true
    };
  } catch (error) {
    console.error('PPTX export error:', error);
    throw error;
  }
};