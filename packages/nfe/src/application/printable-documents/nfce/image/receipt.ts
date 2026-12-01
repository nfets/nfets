export interface ReceiptText {
  kind: 'text';
  text: string;
  align: 'left' | 'center' | 'right';
  bold: boolean;
  size: number;
  href?: string;
}

export interface ReceiptPair {
  kind: 'pair';
  label: string;
  value: string;
  bold: boolean;
  size: number;
}

export interface ReceiptColumns {
  kind: 'columns';
  cells: string[];
  aligns: ('left' | 'center' | 'right')[];
  widths: number[];
  bold: boolean;
  size: number;
}

export interface ReceiptRule {
  kind: 'rule';
}

export interface ReceiptGap {
  kind: 'gap';
  size: number;
}

export interface ReceiptQr {
  kind: 'qr';
  value: string;
  size: number;
}

export interface ReceiptLogo {
  kind: 'logo';
  href: string;
  lines: { text: string; size: number; bold: boolean }[];
}

export type ReceiptBlock =
  | ReceiptText
  | ReceiptPair
  | ReceiptColumns
  | ReceiptRule
  | ReceiptGap
  | ReceiptQr
  | ReceiptLogo;

export interface Receipt {
  width: number;
  blocks: ReceiptBlock[];
  stamp?: string[];
}
