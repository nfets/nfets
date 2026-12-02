import { TpEmis } from '@nfets/nfe/domain';

import type { ReceiptBlock } from '../../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from '../block';
import { SimplificadoMarkup } from './simplified-markup';

export class SimplificadoOperationBlock
  extends SimplificadoMarkup
  implements DanfceImageBlock
{
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const { tpEmis, tpNF, nNF, serie, dhEmi, cUF } = context.data.infNFe.ide;
    return [
      this.text(
        tpEmis === TpEmis.Normal ? 'EMISSÃO NORMAL' : 'EMISSÃO EM CONTINGÊNCIA',
        'center',
        18,
        true,
      ),
      this.text(`0 - ENTRADA / 1 - SAÍDA: ${tpNF}`, 'center', 16, false),
      this.text(
        `Número: ${nNF.padStart(9, '0').replace(/(\d{3})(\d{3})(\d{3})/, '$1.$2.$3')}  Série: ${serie.padStart(3, '0')}`,
        'center',
        16,
        false,
      ),
      this.text(
        `Emissão ${this.when(dhEmi, cUF).substring(0, 10)}`,
        'center',
        16,
        false,
      ),
    ];
  }
}
