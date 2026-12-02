import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class TributesBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const value = this.filled(context.data.infNFe.total.ICMSTot.vTotTrib)
      ? this.money(context.data.infNFe.total.ICMSTot.vTotTrib)
      : '-----';
    return [
      this.text(
        `Tributos Totais Incidentes (Lei Federal 12.741/2012): R$ ${value}`,
        'center',
        16,
        false,
      ),
    ];
  }
}
