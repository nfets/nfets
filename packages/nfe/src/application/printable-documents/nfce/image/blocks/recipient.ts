import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class RecipientBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const dest = context.data.infNFe.dest;
    if (!dest)
      return [this.text('CONSUMIDOR NÃO IDENTIFICADO', 'center', 18, false)];
    const doc =
      this.document(dest.CNPJ, dest.CPF) ||
      (dest.idEstrangeiro ? `Id. Estrangeiro: ${dest.idEstrangeiro}` : '');
    const name = `${dest.xNome ?? ''}${this.consumerAddress(dest.enderDest)}`;
    return [
      this.text(`CONSUMIDOR - ${doc}`, 'center', 18, false),
      ...(name ? [this.text(name, 'center', 18, false)] : []),
    ];
  }
}
