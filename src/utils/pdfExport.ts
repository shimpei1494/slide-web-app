import { jsPDF } from 'jspdf';
import type { AspectRatio } from '../state/atoms';

export interface ExportOptions {
  aspectRatio: AspectRatio;
  quality: number; // 0.1 - 1.0
}

export const exportToPDF = async (
  stageRef: React.RefObject<any>,
  options: ExportOptions = { aspectRatio: '16:9', quality: 0.8 }
) => {
  if (!stageRef.current) {
    throw new Error('Stage reference is not available');
  }

  const stage = stageRef.current;
  
  // PDF用の実際のサイズ（ポイント単位）
  const pdfSizes = {
    '4:3': { width: 720, height: 540 }, // 10×7.5インチ
    '16:9': { width: 720, height: 405 } // 10×5.625インチ
  };
  
  const pdfSize = pdfSizes[options.aspectRatio];
  
  try {
    // PNG形式で透明度を保持してStageを画像として出力
    const dataURL = stage.toDataURL({
      mimeType: 'image/png',
      pixelRatio: 2 // 高解像度
    });

    // PDFドキュメントを作成（横向き）
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'pt',
      format: [pdfSize.width, pdfSize.height]
    });

    // 白い背景を追加
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, pdfSize.width, pdfSize.height, 'F');

    // PNG画像をPDFに追加
    pdf.addImage(
      dataURL,
      'PNG',
      0,
      0,
      pdfSize.width,
      pdfSize.height,
      undefined,
      'FAST'
    );

    // ファイル名を生成
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `slide-${options.aspectRatio}-${timestamp}.pdf`;

    // PDFをダウンロード
    pdf.save(filename);

    return { success: true, filename };
  } catch (error) {
    console.error('PDF export failed:', error);
    throw new Error(`PDF export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const exportMultiPagePDF = async (
  slides: Array<{ stageRef: React.RefObject<any>; title?: string }>,
  options: ExportOptions = { aspectRatio: '16:9', quality: 0.8 }
) => {
  if (slides.length === 0) {
    throw new Error('No slides to export');
  }

  const pdfSizes = {
    '4:3': { width: 720, height: 540 },
    '16:9': { width: 720, height: 405 }
  };
  
  const pdfSize = pdfSizes[options.aspectRatio];

  try {
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'pt',
      format: [pdfSize.width, pdfSize.height]
    });

    for (let i = 0; i < slides.length; i++) {
      const slide = slides[i];
      
      if (!slide.stageRef.current) {
        console.warn(`Slide ${i + 1} stage reference is not available, skipping`);
        continue;
      }

      if (i > 0) {
        pdf.addPage();
      }

      const dataURL = slide.stageRef.current.toDataURL({
        mimeType: 'image/png',
        pixelRatio: 2
      });

      // 白い背景を追加
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, pdfSize.width, pdfSize.height, 'F');

      pdf.addImage(
        dataURL,
        'PNG',
        0,
        0,
        pdfSize.width,
        pdfSize.height,
        undefined,
        'FAST'
      );
    }

    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `slides-${options.aspectRatio}-${timestamp}.pdf`;

    pdf.save(filename);

    return { success: true, filename, pages: slides.length };
  } catch (error) {
    console.error('Multi-page PDF export failed:', error);
    throw new Error(`Multi-page PDF export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};