import { Environment } from '@nfets/core';

import type { ReceiptBlock } from '../../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from '../block';
import { SimplificadoMarkup } from './simplified-markup';

export class SimplificadoNoticesBlock
  extends SimplificadoMarkup
  implements DanfceImageBlock
{
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    if (context.data.infNFe.ide.tpAmb === Environment.Production) return [];
    return [this.text('SEM VALOR FISCAL', 'center', 18, true)];
  }
}
