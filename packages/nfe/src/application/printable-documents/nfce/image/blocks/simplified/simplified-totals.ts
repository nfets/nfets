import type { ReceiptBlock } from '../../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from '../block';
import { SimplificadoMarkup } from './simplified-markup';

export class SimplificadoTotalsBlock
  extends SimplificadoMarkup
  implements DanfceImageBlock
{
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const { det, total } = context.data.infNFe;
    const { vProd, vDesc, vFrete, vSeg, vOutro, vNF } = total.ICMSTot;
    return [
      this.pair('Qtd. Total de Itens', String(this.many(det).length), 18, true),
      this.pair('Valor Total dos Produtos R$', this.money(vProd), 18, true),
      ...this.amount('Valor dos Serviços R$', total.ISSQNtot?.vServ),
      this.pair('Valor Descontos R$', this.money(vDesc), 18, true),
      ...this.amount('Valor Frete R$', vFrete),
      ...this.amount('Valor Seguro R$', vSeg),
      ...this.amount('Outras Despesas R$', vOutro),
      this.pair('Valor Total R$', this.money(vNF), 18, true),
    ];
  }
}
