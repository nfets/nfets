import { DanfceImageDocument } from '../../nfce/image/danfce-image-document';
import type { DanfceImageBlock } from '../../nfce/image/blocks/block';
import { CreditsBlock } from '../../nfce/image/blocks/credits';
import { ItemsBlock } from '../../nfce/image/blocks/items';
import { RuleBlock } from '../../nfce/image/blocks/rule';
import { SimplificadoAccessKeyBlock } from '../../nfce/image/blocks/simplified/simplified-access-key';
import { SimplificadoComplementaryBlock } from '../../nfce/image/blocks/simplified/simplified-complementary';
import { SimplificadoEmitterBlock } from '../../nfce/image/blocks/simplified/simplified-emitter';
import { SimplificadoNoticesBlock } from '../../nfce/image/blocks/simplified/simplified-notices';
import { SimplificadoOperationBlock } from '../../nfce/image/blocks/simplified/simplified-operation';
import { SimplificadoRecipientBlock } from '../../nfce/image/blocks/simplified/simplified-recipient';
import { SimplificadoTitleBlock } from '../../nfce/image/blocks/simplified/simplified-title';
import { SimplificadoTotalsBlock } from '../../nfce/image/blocks/simplified/simplified-totals';
import { SimplificadoTributesBlock } from '../../nfce/image/blocks/simplified/simplified-tributes';

export class DanfeSimplificado58mmImage extends DanfceImageDocument {
  protected readonly width = 384;

  protected get blocks(): DanfceImageBlock[] {
    return [
      new SimplificadoTitleBlock(),
      new RuleBlock(),
      new SimplificadoAccessKeyBlock(),
      new RuleBlock(),
      new SimplificadoEmitterBlock(),
      new SimplificadoNoticesBlock(),
      new RuleBlock(),
      new SimplificadoOperationBlock(),
      new RuleBlock(),
      new SimplificadoRecipientBlock(),
      new RuleBlock(),
      new ItemsBlock(),
      new RuleBlock(),
      new SimplificadoTotalsBlock(),
      new RuleBlock(),
      new SimplificadoTributesBlock(),
      new SimplificadoComplementaryBlock(),
      new CreditsBlock(),
    ];
  }
}
