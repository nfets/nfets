import type { ReceiptBlock } from '../../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from '../block';
import { SimplificadoMarkup } from './simplified-markup';

export class SimplificadoRecipientBlock
  extends SimplificadoMarkup
  implements DanfceImageBlock
{
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const { dest } = context.data.infNFe;
    if (!dest) return [];
    const address = this.address(dest.enderDest);
    return [
      this.text('DESTINATÁRIO', 'center', 18, true),
      this.text(dest.xNome ?? '', 'center', 16, false),
      ...(address ? [this.text(address, 'center', 16, false)] : []),
      this.text(
        `${this.identification(dest.CNPJ, dest.CPF)}${dest.IE ? `  IE: ${dest.IE}` : ''}`,
        'center',
        16,
        false,
      ),
    ];
  }
}
