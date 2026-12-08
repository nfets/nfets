import type { DecimalValue } from '@nfets/core/domain';

export interface GIBSSN {
  pIBSSN: DecimalValue;
  vIBSSN: DecimalValue;
}

export interface GCBSSN {
  pCBSSN: DecimalValue;
  vCBSSN: DecimalValue;
}

export interface GTribSN {
  gIBSSN?: GIBSSN;
  gCBSSN: GCBSSN;
}
