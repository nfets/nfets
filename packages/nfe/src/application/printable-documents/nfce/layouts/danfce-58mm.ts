import { DanfceImageDocument } from '../image/danfce-image-document';
import type { DanfceImageBlock } from '../image/blocks/block';
import { AccessKeyBlock } from '../image/blocks/access-key';
import { AdditionalBlock } from '../image/blocks/additional';
import { CreditsBlock } from '../image/blocks/credits';
import { FiscalBlock } from '../image/blocks/fiscal';
import { HeaderBlock } from '../image/blocks/header';
import { HomologBlock } from '../image/blocks/homolog';
import { ItemsBlock } from '../image/blocks/items';
import { PaymentsBlock } from '../image/blocks/payments';
import { ProtocolBlock } from '../image/blocks/protocol';
import { QrBlock } from '../image/blocks/qr';
import { RecipientBlock } from '../image/blocks/recipient';
import { RuleBlock } from '../image/blocks/rule';
import { TotalsBlock } from '../image/blocks/totals';
import { TributesBlock } from '../image/blocks/tributes';

export class Danfce58mmImage extends DanfceImageDocument {
  protected readonly width = 384;

  protected get blocks(): DanfceImageBlock[] {
    return [
      new HeaderBlock(),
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
      new QrBlock(),
      new TributesBlock(),
      new AdditionalBlock(),
      new CreditsBlock(),
    ];
  }
}

export class Danfce58mmReducedImage extends Danfce58mmImage {
  protected override get blocks(): DanfceImageBlock[] {
    return [
      new HeaderBlock(),
      new FiscalBlock(),
      new HomologBlock(),
      new RuleBlock(),
      new TotalsBlock(),
      new RuleBlock(),
      new PaymentsBlock(),
      new RuleBlock(),
      new AccessKeyBlock(),
      new RuleBlock(),
      new RecipientBlock(),
      new ProtocolBlock(),
      new QrBlock(),
      new TributesBlock(),
      new AdditionalBlock(),
      new CreditsBlock(),
    ];
  }
}
