import type { ReceiptBlock } from '../../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from '../block';
import { SimplificadoMarkup } from './simplified-markup';

export class SimplificadoTipo2FiscoBlock
  extends SimplificadoMarkup
  implements DanfceImageBlock
{
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const text = this.paragraphs(context.data.infNFe.infAdic?.infAdFisco);
    if (text === '') return [];
    return [this.text(text, 'center', 16, false)];
  }
}
