import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class AdditionalBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const textValue = (context.data.infNFe.infAdic?.infCpl ?? '')
      .replaceAll(';', '\n')
      .split('\n')
      .map((line) => this.visible(line))
      .filter((line) => line.length > 0)
      .join('\n');
    if (textValue === '') return [];
    return [this.text(textValue, 'center', 16, false)];
  }
}
