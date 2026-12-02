import type { ReceiptBlock } from '../../receipt';
import type { DanfceImageBlock } from '../block';
import { SimplificadoMarkup } from './simplified-markup';

export class SimplificadoTitleBlock
  extends SimplificadoMarkup
  implements DanfceImageBlock
{
  public build(): ReceiptBlock[] {
    return [this.text('DANFE Simplificado', 'center', 22, true)];
  }
}
