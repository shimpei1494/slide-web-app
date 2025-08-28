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

// px を inch に変換（96 DPI基準）
const pxToInch = (px: number): number => px / 96;

// PowerPointの標準サイズ
const getSlideSize = (aspectRatio: '4:3' | '16:9') => {
  if (aspectRatio === '4:3') {
    return { width: 10, height: 7.5 }; // インチ
  } else {
    return { width: 10, height: 5.625 }; // インチ
  }
};

// 色の変換 (hex → PowerPoint形式)
const convertColor = (color: string | { color: string } | undefined): string => {
  if (!color) {
    return '000000'; // デフォルト色（黒）
  }
  
  let colorStr: string;
  if (typeof color === 'object' && color.color) {
    colorStr = color.color;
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

// 図形タイプの変換
const convertShapeType = (shape: string): string => {
  switch (shape) {
    case 'rect':
      return 'rect';
    case 'ellipse':
      return 'ellipse';
    case 'triangle':
      return 'triangle';
    case 'arrow':
      return 'rightArrow';
    case 'line':
      return 'line';
    default:
      return 'rect';
  }
};

// テキスト要素をPPTXに変換
const convertTextElement = (element: TextElement, slide: any, slideSize: { width: number, height: number }) => {
  const x = pxToInch(element.x);
  const y = pxToInch(element.y);
  const w = pxToInch(element.w);
  const h = pxToInch(element.h);

  // スライドサイズに対する相対位置で調整
  const relativeX = (x / 10) * slideSize.width;
  const relativeY = (y / 7.5) * slideSize.height;
  const relativeW = (w / 10) * slideSize.width;
  const relativeH = (h / 7.5) * slideSize.height;

  slide.addText(element.text || 'Sample Text', {
    x: relativeX,
    y: relativeY,
    w: relativeW,
    h: relativeH,
    fontSize: element.font.size || 16,
    color: convertColor(element.font.color),
    fontFace: element.font.family || 'Arial',
    bold: element.font.weight === 700,
    align: element.align || 'left',
    valign: 'top'
  });
};

// 図形要素をPPTXに変換
const convertShapeElement = (element: ShapeElement, slide: any, slideSize: { width: number, height: number }) => {
  const x = pxToInch(element.x);
  const y = pxToInch(element.y);
  const w = pxToInch(element.w);
  const h = pxToInch(element.h);

  // スライドサイズに対する相対位置で調整
  const relativeX = (x / 10) * slideSize.width;
  const relativeY = (y / 7.5) * slideSize.height;
  const relativeW = (w / 10) * slideSize.width;
  const relativeH = (h / 7.5) * slideSize.height;

  if (element.shape === 'line') {
    // 線の場合
    slide.addShape('line', {
      x: relativeX,
      y: relativeY,
      w: relativeW,
      h: 0.02, // 線の太さ
      line: {
        color: convertColor(element.stroke),
        width: 2
      }
    });
  } else {
    // その他の図形
    const shapeOptions: any = {
      x: relativeX,
      y: relativeY,
      w: relativeW,
      h: relativeH,
      fill: convertColor(element.fill),
      line: {
        color: convertColor(element.stroke),
        width: 1
      }
    };

    // 角丸の設定
    if (element.shape === 'rect' && element.cornerRadius) {
      shapeOptions.rectRadius = element.cornerRadius / 10;
    }

    slide.addShape(convertShapeType(element.shape), shapeOptions);
  }
};

// 要素をPPTXに変換
const convertElement = (element: Element, slide: any, slideSize: { width: number, height: number }) => {
  switch (element.type) {
    case 'text':
      convertTextElement(element as TextElement, slide, slideSize);
      break;
    case 'shape':
      convertShapeElement(element as ShapeElement, slide, slideSize);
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

    // 各要素をPPTXに変換
    if (targetSlide.elements && targetSlide.elements.length > 0) {
      // z-index順にソート
      const sortedElements = [...targetSlide.elements].sort((a, b) => a.z - b.z);
      
      sortedElements.forEach(element => {
        convertElement(element, slide, slideSize);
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