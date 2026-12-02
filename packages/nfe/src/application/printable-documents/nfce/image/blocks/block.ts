import type { NFe } from '@nfets/nfe/domain';
import type { ProtNFe } from '@nfets/nfe/domain/entities/nfe/prot-nfe';
import type { RetEvento } from '@nfets/nfe/domain/entities/services/evento';

import type { ReceiptBlock } from '../receipt';

export interface DanfceImageBlockContext {
  data: NFe;
  prot?: ProtNFe;
  events: RetEvento[];
  logo?: string;
  credits?: string;
  width: number;
}

export interface DanfceImageBlock {
  build(context: DanfceImageBlockContext): ReceiptBlock[];
}
