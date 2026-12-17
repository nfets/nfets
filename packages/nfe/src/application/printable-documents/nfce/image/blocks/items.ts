import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class ItemsBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const widths = [0.2, 0.12, 0.33, 0.35];
    const aligns: ('left' | 'center' | 'right')[] = [
      'left',
      'center',
      'center',
      'right',
    ];
    const detailWidths = [0.3, 0.7];
    const detailAligns: ('left' | 'center' | 'right')[] = ['left', 'left'];
    return [
      this.columns(
        ['CÓDIGO', 'DESCRIÇÃO'],
        detailAligns,
        detailWidths,
        18,
        true,
      ),
      this.columns(['QTD', 'UN', 'VL UNIT', 'TOTAL'], aligns, widths, 18, true),
      ...this.many(context.data.infNFe.det).flatMap((item) => [
        this.columns(
          [item.prod.cProd, item.prod.xProd],
          detailAligns,
          detailWidths,
          18,
          false,
        ),
        this.columns(
          [
            this.money(item.prod.qCom, 4),
            item.prod.uCom,
            this.money(item.prod.vUnCom, 4, 4),
            this.money(item.prod.vProd),
          ],
          aligns,
          widths,
          18,
          false,
        ),
        ...(this.filled(item.prod.vDesc)
          ? [this.pair('Desconto', this.money(item.prod.vDesc), 18, false)]
          : []),
        this.gap(6),
      ]),
    ];
  }
}
