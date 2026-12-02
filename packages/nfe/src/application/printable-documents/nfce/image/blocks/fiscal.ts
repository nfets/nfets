import { TpEmis } from '@nfets/nfe/domain';

import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class FiscalBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const { data, prot } = context;
    if (data.infNFe.ide.tpEmis !== TpEmis.Normal) {
      return [
        this.text(
          prot
            ? 'EMITIDA EM CONTINGÊNCIA'
            : 'EMITIDA EM CONTINGÊNCIA\nPendente de autorização',
          'center',
          16,
          true,
        ),
      ];
    }
    if (!prot)
      return [
        this.text(
          'PENDENTE DE AUTORIZAÇÃO - SEM VALOR FISCAL',
          'center',
          16,
          true,
        ),
      ];
    return [];
  }
}
