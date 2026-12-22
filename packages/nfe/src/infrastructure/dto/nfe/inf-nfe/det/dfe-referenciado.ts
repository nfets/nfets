import { DFeReferenciado as IDFeReferenciado } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/dfe-referenciado';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class DFeReferenciado implements IDFeReferenciado {
  @IsString()
  public chaveAcesso!: string;

  @IsOptional()
  @IsString()
  public nItem?: string;

  @IsOptional()
  @IsIn(['1', '2', '3'])
  public indRefPerda?: '1' | '2' | '3';
}
