export type Document = {
  id: string;
  title: string;
  width: number;
  height: number;
  slides: Slide[];
  createdAt: string;
  updatedAt: string;
};

export type Slide = {
  id: string;
  name?: string;
  elements: Element[];
  background?: { type: 'color'|'image'; value: string };
  thumbnail?: string;
};

export type Element = TextElement | ShapeElement | ImageElement | GroupElement;

type Base = {
  id: string;
  x: number; 
  y: number; 
  w: number; 
  h: number;
  rotation?: number;
  opacity?: number;
  locked?: boolean;
  z: number;
  name?: string;
};

export type TextElement = Base & {
  type: 'text';
  text: string;
  font: { 
    family: string; 
    size: number; 
    weight?: number; 
    color?: string; 
    lineHeight?: number 
  };
  align?: 'left'|'center'|'right';
};

export type ShapeElement = Base & {
  type: 'shape';
  shape: 'rect'|'ellipse'|'triangle'|'diamond'|'arrow'|'line';
  fill?: { color?: string; alpha?: number };
  stroke?: { color?: string; width?: number; dash?: number[] };
  cornerRadius?: number;
  shadow?: { blur: number; offsetX: number; offsetY: number; color: string; alpha?: number };
};

export type ImageElement = Base & {
  type: 'image';
  src: string;
  naturalW?: number;
  naturalH?: number;
  crop?: { x: number; y: number; w: number; h: number };
};

export type GroupElement = Base & {
  type: 'group';
  children: Element[];
};