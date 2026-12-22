import { IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { EnderDest } from './ender-dest';
import { IdentificacaoAdicional } from '../identificacao-adicional';

import type { IdentificacaoAdicional as IIdentificacaoAdicional } from '@nfets/nfe/domain/entities/nfe/inf-nfe/identificacao-adicional';
import type { Dest as IDest } from '@nfets/nfe/domain/entities/nfe/inf-nfe/dest';
import type { EnderDest as IEnderDest } from '@nfets/nfe/domain/entities/nfe/inf-nfe/dest';
import { Choice } from '@nfets/core/application';

@Choice<IDest>({ properties: ['CNPJ', 'CPF'], required: true })
export class Dest implements IDest {
  @IsOptional()
  @IsString()
  public CNPJ?: string = '' as const;

  @IsOptional()
  @IsString()
  public CPF?: string = '' as const;

  @IsOptional()
  @IsString()
  public idEstrangeiro?: string;

  @IsOptional()
  @IsString()
  public xNome?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => EnderDest)
  public enderDest?: IEnderDest;

  @IsString()
  public indIEDest!: string;

  @IsOptional()
  @IsString()
  public IE?: string;

  @IsOptional()
  @IsString()
  public ISUF?: string;

  @IsOptional()
  @IsString()
  public IM?: string;

  @IsOptional()
  @IsString()
  public email?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => IdentificacaoAdicional)
  public gIdentificacaoAdicional?: IIdentificacaoAdicional;

  @IsOptional()
  @IsString()
  public cCIBObra?: string;
}
