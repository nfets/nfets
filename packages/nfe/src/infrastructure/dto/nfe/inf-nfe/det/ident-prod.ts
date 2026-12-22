import { IdentProd as IIdentProd } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/ident-prod';
import { IsOptional, IsString } from 'class-validator';

export class IdentProd implements IIdentProd {
  @IsOptional()
  @IsString()
  public tpIdentProd?: string;

  @IsOptional()
  @IsString()
  public cIdentProd?: string;

  @IsOptional()
  @IsString()
  public indAutomotor?: string;
}
