import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';

export class QrBlock implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const value = context.data.infNFeSupl?.qrCode;
    if (!value) return [];
    return [{ kind: 'qr', value, size: Math.round(context.width * 0.8) }];
  }
}
