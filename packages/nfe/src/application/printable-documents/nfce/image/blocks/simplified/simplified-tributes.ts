import type { ReceiptBlock } from '../../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from '../block';
import { SimplificadoMarkup } from './simplified-markup';

export class SimplificadoTributesBlock
  extends SimplificadoMarkup
  implements DanfceImageBlock
{
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const { vTotTrib } = context.data.infNFe.total.ICMSTot;
    const value = vTotTrib ? this.money(vTotTrib) : '-----';
    return [
      this.text(
        `Informação dos Tributos Totais Incidentes (Lei Federal 12.741/2012): R$ ${value}`,
        'left',
        16,
        false,
      ),
    ];
  }
}
