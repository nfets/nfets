import * as QRCodeLib from 'qrcode';

import { ReceiptFonts, type ReceiptTextAnchor } from './receipt-font';
import type {
  Receipt,
  ReceiptBlock,
  ReceiptColumns,
  ReceiptLogo,
} from './receipt';

const PAD = 8;
const LINE_GAP = 4;
const QR_GAP = 20;
const PAIR_GAP = 8;

interface Drawn {
  y: number;
  parts: string[];
}

export class SvgReceipt {
  private readonly fonts = new ReceiptFonts();

  public render(receipt: Receipt): string {
    const drawn = receipt.blocks.reduce<Drawn>(
      (current, block) => this.draw(current, block, receipt.width),
      { y: PAD, parts: [] },
    );
    const height = drawn.y + PAD;
    const stamp = receipt.stamp?.length
      ? this.stamp(receipt.stamp, receipt.width, height)
      : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${receipt.width}" height="${height}" viewBox="0 0 ${receipt.width} ${height}"><rect width="100%" height="100%" fill="#ffffff"/>${drawn.parts.join('')}${stamp}</svg>`;
  }

  private stamp(lines: string[], width: number, height: number): string {
    const maxWidth = width * 0.9;
    const sizes = lines.map((line, index) => {
      const size = index === 0 ? 28 : 10;
      const estimated = line.length * size * 0.56;
      return estimated > maxWidth ? (size * maxWidth) / estimated : size;
    });
    const total = sizes.reduce((acc, size) => acc + size, 0) * 1.1;
    let top = Math.max((height - total) / 2, 0);
    return lines
      .map((line, index) => {
        const size = sizes[index];
        const y = top + size;
        top += size * 1.1;
        return `<path d="${this.fonts.outline(line, width / 2, y, size, true, 'middle')}" fill="#000000" fill-opacity="0.6"/>`;
      })
      .join('');
  }

  private draw(drawn: Drawn, block: ReceiptBlock, width: number): Drawn {
    if (block.kind === 'rule') return this.rule(drawn);
    if (block.kind === 'gap')
      return { y: drawn.y + block.size, parts: drawn.parts };
    if (block.kind === 'qr')
      return this.qr(drawn, block.value, block.size, width);
    if (block.kind === 'pair')
      return this.pair(
        drawn,
        block.label,
        block.value,
        block.size,
        block.bold,
        width,
      );
    if (block.kind === 'columns') return this.columns(drawn, block, width);
    if (block.kind === 'logo') return this.logo(drawn, block, width);
    return this.text(
      drawn,
      block.text,
      block.align,
      block.size,
      block.bold,
      width,
      block.href,
    );
  }

  private logo(drawn: Drawn, block: ReceiptLogo, width: number): Drawn {
    const imageWidth = 48;
    const imageHeight = 40;
    const left = PAD + imageWidth + 8;
    const column = width - PAD - left;
    const lines = block.lines.flatMap((line) =>
      this.wrapWidth(line.text, line.size, column, line.bold).map((value) => ({
        value,
        size: line.size,
        bold: line.bold,
      })),
    );
    const textHeight = lines.reduce(
      (acc, line) => acc + line.size + LINE_GAP,
      0,
    );
    const blockHeight = Math.max(imageHeight, textHeight);
    const imageY = drawn.y + (blockHeight - imageHeight) / 2;
    let y = drawn.y + Math.max((blockHeight - textHeight) / 2, 0);
    const parts = lines.map((line) => {
      const tag = this.tag(
        left + column / 2,
        y + line.size,
        line.size,
        line.bold,
        'middle',
        line.value,
      );
      y += line.size + LINE_GAP;
      return tag;
    });
    return {
      y: drawn.y + blockHeight,
      parts: [
        ...drawn.parts,
        `<image href="${this.escape(block.href)}" x="${PAD}" y="${imageY}" width="${imageWidth}" height="${imageHeight}"/>`,
        ...parts,
      ],
    };
  }

  private text(
    drawn: Drawn,
    value: string,
    align: 'left' | 'center' | 'right',
    size: number,
    bold: boolean,
    width: number,
    href?: string,
  ): Drawn {
    const lines = this.wrap(value, size, width, bold);
    const anchor =
      align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start';
    const x =
      align === 'center' ? width / 2 : align === 'right' ? width - PAD : PAD;
    const parts = lines.map((line, index) =>
      this.tag(
        x,
        drawn.y + index * (size + LINE_GAP) + size,
        size,
        bold,
        anchor,
        line,
        href,
      ),
    );
    return {
      y: drawn.y + lines.length * (size + LINE_GAP),
      parts: [...drawn.parts, ...parts],
    };
  }

  private pair(
    drawn: Drawn,
    label: string,
    value: string,
    size: number,
    bold: boolean,
    width: number,
  ): Drawn {
    const inner = width - PAD * 2;
    const char = size * 0.56;
    const valueMax = Math.min(
      Math.max(this.fonts.measure(value, size, bold), char),
      inner - char - PAIR_GAP,
    );
    const labelLines = this.wrapWidth(
      label,
      size,
      inner - valueMax - PAIR_GAP,
      bold,
    );
    const valueLines = this.wrapWidth(value, size, valueMax, bold);
    const rows = Math.max(labelLines.length, valueLines.length);
    const parts: string[] = [];
    for (let row = 0; row < rows; row++) {
      const y = drawn.y + row * (size + LINE_GAP) + size;
      if (labelLines[row])
        parts.push(this.tag(PAD, y, size, bold, 'start', labelLines[row]));
      if (valueLines[row])
        parts.push(
          this.tag(width - PAD, y, size, bold, 'end', valueLines[row]),
        );
    }
    return {
      y: drawn.y + rows * (size + LINE_GAP),
      parts: [...drawn.parts, ...parts],
    };
  }

  private columns(drawn: Drawn, block: ReceiptColumns, width: number): Drawn {
    const inner = width - PAD * 2;
    const lines = block.cells.map((cell, index) =>
      this.wrapWidth(cell, block.size, inner * block.widths[index], block.bold),
    );
    const rows = Math.max(1, ...lines.map((line) => line.length));
    const parts: string[] = [];
    let cursor = PAD;
    block.cells.forEach((_, index) => {
      const column = inner * block.widths[index];
      const align = block.aligns[index];
      const anchor =
        align === 'right' ? 'end' : align === 'center' ? 'middle' : 'start';
      const x =
        align === 'right'
          ? cursor + column
          : align === 'center'
            ? cursor + column / 2
            : cursor;
      for (let row = 0; row < lines[index].length; row++) {
        parts.push(
          this.tag(
            x,
            drawn.y + row * (block.size + LINE_GAP) + block.size,
            block.size,
            block.bold,
            anchor,
            lines[index][row],
          ),
        );
      }
      cursor += column;
    });
    return {
      y: drawn.y + rows * (block.size + LINE_GAP),
      parts: [...drawn.parts, ...parts],
    };
  }

  private wrap(
    value: string,
    size: number,
    width: number,
    bold: boolean,
  ): string[] {
    return this.wrapWidth(value, size, width - PAD * 2, bold);
  }

  private wrapWidth(
    value: string,
    size: number,
    max: number,
    bold: boolean,
  ): string[] {
    const fits = (text: string) => this.fonts.measure(text, size, bold) <= max;
    return value.split('\n').flatMap((line) => {
      const words = line.split(' ').flatMap((word) => this.pieces(word, fits));
      const lines: string[] = [];
      let current = '';
      for (const word of words) {
        const next = current === '' ? word : `${current} ${word}`;
        if (fits(next)) {
          current = next;
          continue;
        }
        if (current !== '') lines.push(current);
        current = word;
      }
      if (current !== '') lines.push(current);
      return lines.length > 0 ? lines : [''];
    });
  }

  private pieces(word: string, fits: (text: string) => boolean): string[] {
    if (fits(word)) return [word];
    const parts: string[] = [];
    let rest = word;
    while (!fits(rest)) {
      let cut = 1;
      while (cut < rest.length && fits(rest.slice(0, cut + 1))) cut++;
      parts.push(rest.slice(0, cut));
      rest = rest.slice(cut);
    }
    return rest === '' ? parts : [...parts, rest];
  }

  private rule(drawn: Drawn): Drawn {
    return { y: drawn.y + 18, parts: drawn.parts };
  }

  private qr(
    drawn: Drawn,
    content: string,
    size: number,
    width: number,
  ): Drawn {
    const symbol = QRCodeLib.create(content, { errorCorrectionLevel: 'M' });
    const modules = symbol.modules.size;
    const modulePx = Math.max(1, Math.floor(size / modules));
    const qrPx = modulePx * modules;
    const offsetX = Math.floor((width - qrPx) / 2);
    const top = drawn.y + QR_GAP;
    const rects: string[] = [];
    for (let row = 0; row < modules; row++) {
      for (let column = 0; column < modules; column++) {
        if (!symbol.modules.get(row, column)) continue;
        rects.push(
          `<rect x="${offsetX + column * modulePx}" y="${top + row * modulePx}" width="${modulePx}" height="${modulePx}" fill="#000000"/>`,
        );
      }
    }
    return { y: top + qrPx + QR_GAP, parts: [...drawn.parts, ...rects] };
  }

  private tag(
    x: number,
    y: number,
    size: number,
    bold: boolean,
    anchor: ReceiptTextAnchor,
    value: string,
    href?: string,
  ): string {
    const node = `<path d="${this.fonts.outline(value, x, y, size, bold, anchor)}" fill="#000000"/>`;
    if (!href) return node;
    return `<a href="${this.escape(href)}">${node}</a>`;
  }

  private escape(value: string): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }
}
