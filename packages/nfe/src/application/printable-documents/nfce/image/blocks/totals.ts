import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class TotalsBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const { ICMSTot, ISSQNtot, IBSCBSTot, ISTot } = context.data.infNFe.total;
    return [
      this.pair(
        'Qtde. Total de Itens',
        String(this.many(context.data.infNFe.det).length),
        18,
        false,
      ),
      ...this.amount('Valor Total dos Produtos', ICMSTot.vProd),
      ...this.amount('Valor dos Serviços R$', ISSQNtot?.vServ),
      ...this.amount('Valor Total dos Descontos', ICMSTot.vDesc, '-'),
      ...this.amount('Frete total R$', ICMSTot.vFrete),
      ...this.amount('Seguro total R$', ICMSTot.vSeg),
      ...this.amount('Outras despesas total R$', ICMSTot.vOutro),
      ...this.amount('(+) CBS R$', IBSCBSTot?.gCBS?.vCBS),
      ...this.amount('(+) IBS R$', IBSCBSTot?.gIBS?.vIBS),
      ...this.amount('(+) IS R$', ISTot?.vIS),
      this.pair('Valor a Pagar', this.money(ICMSTot.vNF), 18, true),
    ];
  }
}
