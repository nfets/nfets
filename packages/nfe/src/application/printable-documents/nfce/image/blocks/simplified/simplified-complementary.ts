import type { ReceiptBlock } from '../../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from '../block';
import { SimplificadoMarkup } from './simplified-markup';

export class SimplificadoComplementaryBlock
  extends SimplificadoMarkup
  implements DanfceImageBlock
{
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const text = this.paragraphs(context.data.infNFe.infAdic?.infCpl);
    if (text === '') return [];
    return [this.text(text, 'left', 16, false)];
  }
}
