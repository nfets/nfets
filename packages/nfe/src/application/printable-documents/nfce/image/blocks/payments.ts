import { TPagLabels } from '@nfets/nfe/domain/entities/constants/tpag';

import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class PaymentsBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const payments = this.many(context.data.infNFe.pag.detPag);
    return [
      ...(payments.length > 0
        ? [
            this.pair('Forma de Pagamento', 'Valor pago R$', 18, true),
            ...payments.map((payment) =>
              this.pair(
                TPagLabels[payment.tPag],
                this.money(payment.vPag),
                18,
                false,
              ),
            ),
          ]
        : []),
      ...(this.filled(context.data.infNFe.pag.vTroco)
        ? [
            this.pair(
              'Troco R$',
              this.money(context.data.infNFe.pag.vTroco),
              18,
              false,
            ),
          ]
        : []),
    ];
  }
}
