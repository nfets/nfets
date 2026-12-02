import { parse, type Font } from 'opentype.js';
import medium from './fonts/Roboto-Medium.ttf';
import regular from './fonts/Roboto-Regular.ttf';

export type ReceiptTextAnchor = 'start' | 'middle' | 'end';

export class ReceiptFonts {
  private regularFont?: Font;
  private mediumFont?: Font;

  public outline(
    text: string,
    x: number,
    y: number,
    size: number,
    bold: boolean,
    anchor: ReceiptTextAnchor,
  ): string {
    const font = this.font(bold);
    const width = font.getAdvanceWidth(text, size);
    const left =
      anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
    return font.getPath(text, left, y, size).toPathData(2);
  }

  public measure(text: string, size: number, bold: boolean): number {
    return this.font(bold).getAdvanceWidth(text, size);
  }

  private font(bold: boolean): Font {
    if (bold) return (this.mediumFont ??= this.parse(medium));
    return (this.regularFont ??= this.parse(regular));
  }

  private parse(bytes: Uint8Array): Font {
    const { buffer, byteOffset, byteLength } = bytes;
    return parse(buffer.slice(byteOffset, byteOffset + byteLength));
  }
}
