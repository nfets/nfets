import { type GTribSNTot as IGTribSNTot } from '@nfets/nfe/domain/entities/nfe/inf-nfe/total';
import { TransformDecimal } from '@nfets/core/application';
import type { DecimalValue } from '@nfets/core/domain';

export class GTribSNTot implements IGTribSNTot {
  @TransformDecimal({ fixed: 2 })
  public vIBSSN!: DecimalValue;

  @TransformDecimal({ fixed: 2 })
  public vCBSSN!: DecimalValue;
}
