import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class AccessKeyBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const id = context.data.infNFe.$.Id;
    const url = context.data.infNFeSupl?.urlChave ?? '';
    return [
      this.text('Consulte pela Chave de Acesso em', 'center', 16, false),
      ...(url ? [this.text(url, 'center', 16, false)] : []),
      ...(id
        ? [
            this.text(
              id
                .substring(3)
                .replace(/(.{4})/g, '$1 ')
                .trim(),
              'center',
              16,
              false,
            ),
          ]
        : []),
    ];
  }
}
