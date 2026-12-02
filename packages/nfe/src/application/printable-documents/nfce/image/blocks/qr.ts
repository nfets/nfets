import { TpEmis } from '@nfets/nfe/domain';

import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';

export class QrBlock implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const value = context.data.infNFeSupl?.qrCode;
    if (!value) return [];
    const ratio = context.data.infNFe.ide.tpEmis === TpEmis.Normal ? 0.8 : 1;
    return [{ kind: 'qr', value, size: Math.round(context.width * ratio) }];
  }
}
