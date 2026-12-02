import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class RuleBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(_context: DanfceImageBlockContext): ReceiptBlock[] {
    return [this.rule()];
  }
}
