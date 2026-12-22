import { CBS as ICBS } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/imposto/ibscbs/cbs';
import { IsIn, IsOptional, ValidateNested } from 'class-validator';
import { TransformDecimal } from '@nfets/core/application';
import type { DecimalValue } from '@nfets/core/domain';
import { Type } from 'class-transformer';
import { DevTrib } from './dev-trib';
import { Dif } from './dif';
import { Red } from './red';
import { ALCZFMCBS } from './alc-zfm-cbs';

export class CBS implements ICBS {
  @TransformDecimal({ fixed: 4 })
  public pCBS!: DecimalValue;

  @IsOptional()
  @ValidateNested()
  @Type(() => Dif)
  public gDif?: Dif;

  @IsOptional()
  @ValidateNested()
  @Type(() => DevTrib)
  public gDevTrib?: DevTrib;

  @IsOptional()
  @ValidateNested()
  @Type(() => Red)
  public gRed?: Red;

  @IsOptional()
  @ValidateNested()
  @Type(() => ALCZFMCBS)
  public gALCZFMCBS?: ALCZFMCBS;

  @TransformDecimal({ fixed: 2 })
  public vCBS!: DecimalValue;

  @IsOptional()
  @IsIn(['1'])
  public indTransicao408?: '1';
}
