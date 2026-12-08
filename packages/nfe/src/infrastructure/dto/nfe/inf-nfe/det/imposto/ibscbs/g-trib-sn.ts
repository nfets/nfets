import {
  type GIBSSN as IGIBSSN,
  type GCBSSN as IGCBSSN,
  type GTribSN as IGTribSN,
} from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/imposto/ibscbs/g-trib-sn';
import type { DecimalValue } from '@nfets/core/domain';

import { IsDefined, IsOptional, ValidateNested } from 'class-validator';
import { TransformDecimal } from '@nfets/core/application';
import { Type } from 'class-transformer';

export class GIBSSN implements IGIBSSN {
  @TransformDecimal({ fixed: 4 })
  public pIBSSN!: DecimalValue;

  @TransformDecimal({ fixed: 2 })
  public vIBSSN!: DecimalValue;
}

export class GCBSSN implements IGCBSSN {
  @TransformDecimal({ fixed: 4 })
  public pCBSSN!: DecimalValue;

  @TransformDecimal({ fixed: 2 })
  public vCBSSN!: DecimalValue;
}

export class GTribSN implements IGTribSN {
  @IsOptional()
  @ValidateNested()
  @Type(() => GIBSSN)
  public gIBSSN?: GIBSSN;

  @IsDefined()
  @ValidateNested()
  @Type(() => GCBSSN)
  public gCBSSN!: GCBSSN;
}
