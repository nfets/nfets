declare module 'opentype.js' {
  export interface Path {
    toPathData(decimalPlaces: number): string;
  }

  export interface Font {
    getAdvanceWidth(text: string, fontSize: number): number;
    getPath(text: string, x: number, y: number, fontSize: number): Path;
  }

  export function parse(buffer: ArrayBuffer | SharedArrayBuffer): Font;
}

declare module '*.ttf' {
  const bytes: Uint8Array;
  export default bytes;
}
