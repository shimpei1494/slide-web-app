import Konva from 'konva';

export interface StagePosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Konva Stage上の要素の座標をDOM座標系に変換する
 * @param stage Konva Stage
 * @param elementX 要素のX座標
 * @param elementY 要素のY座標
 * @param elementWidth 要素の幅
 * @param elementHeight 要素の高さ
 * @returns DOM座標系での位置とサイズ
 */
export const convertStageToDOM = (
  stage: Konva.Stage,
  elementX: number,
  elementY: number,
  elementWidth: number,
  elementHeight: number
): StagePosition => {
  // Stage container の DOM 座標を取得
  const stageContainer = stage.container();
  const containerRect = stageContainer.getBoundingClientRect();
  
  // Stage の変換行列を取得（スケール、回転などを考慮）
  const stageTransform = stage.getAbsoluteTransform();
  
  // 要素の左上角の座標を変換
  const topLeft = stageTransform.point({ x: elementX, y: elementY });
  
  // DOM座標系での実際の位置を計算
  const domX = containerRect.left + topLeft.x;
  const domY = containerRect.top + topLeft.y;
  
  // スケール考慮後のサイズを計算
  const scaleX = stage.scaleX();
  const scaleY = stage.scaleY();
  const domWidth = elementWidth * scaleX;
  const domHeight = elementHeight * scaleY;
  
  return {
    x: domX,
    y: domY,
    width: domWidth,
    height: domHeight
  };
};

/**
 * DOM座標をKonva Stage座標に変換する
 * @param stage Konva Stage
 * @param domX DOM X座標
 * @param domY DOM Y座標
 * @returns Stage座標系での位置
 */
export const convertDOMToStage = (
  stage: Konva.Stage,
  domX: number,
  domY: number
): { x: number; y: number } => {
  // Stage container の DOM 座標を取得
  const stageContainer = stage.container();
  const containerRect = stageContainer.getBoundingClientRect();
  
  // DOM座標をStage相対座標に変換
  const relativeX = domX - containerRect.left;
  const relativeY = domY - containerRect.top;
  
  // Stage の逆変換行列を適用
  const stageTransform = stage.getAbsoluteTransform().copy();
  stageTransform.invert();
  
  const stagePoint = stageTransform.point({ x: relativeX, y: relativeY });
  
  return {
    x: stagePoint.x,
    y: stagePoint.y
  };
};

/**
 * Stage の現在のスケール値を取得
 * @param stage Konva Stage
 * @returns スケール値
 */
export const getStageScale = (stage: Konva.Stage) => {
  return {
    scaleX: stage.scaleX(),
    scaleY: stage.scaleY()
  };
};

/**
 * テキスト要素の実際の描画位置を取得（回転・変形を考慮）
 * @param textNode Konva Text ノード
 * @returns 変形を考慮した位置とサイズ
 */
export const getTextBounds = (textNode: Konva.Text) => {
  const stage = textNode.getStage();
  if (!stage) {
    return null;
  }
  
  // テキストノードのクライアント座標を取得
  const clientRect = textNode.getClientRect();
  
  return convertStageToDOM(
    stage,
    clientRect.x,
    clientRect.y,
    clientRect.width,
    clientRect.height
  );
};