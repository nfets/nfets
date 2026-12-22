import type { DecimalValue } from '@nfets/core/domain';
import { type TribRegular } from './trib-regular';
import { type TribCompraGov } from './trib-compra-gov';
import { type IBSMun } from './ibs-mun';
import { type IBSUF } from './ibs-uf';
import { type CBS } from './cbs';
import { type RedBC } from './red-bc';

export interface GIBSCBS {
  vBC: DecimalValue;
  gIBSUF?: IBSUF;
  gIBSMun?: IBSMun;
  vIBS: DecimalValue;
  gRedBC?: RedBC;
  gCBS?: CBS;
  gTribRegular?: TribRegular;
  gTribCompraGov?: TribCompraGov;
}
