import { DanfceImageDocument } from '../../nfce/image/danfce-image-document';
import type { DanfceImageBlock } from '../../nfce/image/blocks/block';
import { AccessKeyBlock } from '../../nfce/image/blocks/access-key';
import { AdditionalBlock } from '../../nfce/image/blocks/additional';
import { CreditsBlock } from '../../nfce/image/blocks/credits';
import { FiscalBlock } from '../../nfce/image/blocks/fiscal';
import { HomologBlock } from '../../nfce/image/blocks/homolog';
import { ItemsBlock } from '../../nfce/image/blocks/items';
import { PaymentsBlock } from '../../nfce/image/blocks/payments';
import { ProtocolBlock } from '../../nfce/image/blocks/protocol';
import { QrBlock } from '../../nfce/image/blocks/qr';
import { RecipientBlock } from '../../nfce/image/blocks/recipient';
import { RuleBlock } from '../../nfce/image/blocks/rule';
import { SimplificadoTipo2FiscoBlock } from '../../nfce/image/blocks/simplified/simplified-tipo2-fisco';
import { SimplificadoTipo2HeaderBlock } from '../../nfce/image/blocks/simplified/simplified-tipo2-header';
import { TotalsBlock } from '../../nfce/image/blocks/totals';
import { TributesBlock } from '../../nfce/image/blocks/tributes';

export class DanfeSimplificadoTipo258mmImage extends DanfceImageDocument {
  protected readonly width = 384;

  protected get blocks(): DanfceImageBlock[] {
    return [
      new SimplificadoTipo2HeaderBlock(),
      new FiscalBlock(),
      new HomologBlock(),
      new RuleBlock(),
      new ItemsBlock(),
      new RuleBlock(),
      new TotalsBlock(),
      new RuleBlock(),
      new PaymentsBlock(),
      new RuleBlock(),
      new AccessKeyBlock(),
      new RuleBlock(),
      new RecipientBlock(),
      new ProtocolBlock(),
      new FiscalBlock(),
      new QrBlock(),
      new SimplificadoTipo2FiscoBlock(),
      new TributesBlock(),
      new AdditionalBlock(),
      new CreditsBlock(),
    ];
  }
}
