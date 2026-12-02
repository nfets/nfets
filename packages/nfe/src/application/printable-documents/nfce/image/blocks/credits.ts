import { defaultCreditsText } from '@nfets/nfe/domain/entities/printable-documents/nfce';

import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class CreditsBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const credits = context.credits;
    if (!credits) return [];
    const href =
      credits === defaultCreditsText
        ? 'https://github.com/nfets/nfets'
        : undefined;
    return [this.gap(8), this.text(credits, 'center', 16, false, href)];
  }
}
