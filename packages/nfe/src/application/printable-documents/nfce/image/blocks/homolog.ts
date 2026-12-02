import { Environment } from '@nfets/core';

import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class HomologBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    if (context.data.infNFe.ide.tpAmb === Environment.Production) return [];
    return [
      this.text(
        'EMITIDA EM AMBIENTE DE HOMOLOGAÇÃO – SEM VALOR FISCAL',
        'center',
        16,
        true,
      ),
    ];
  }
}
