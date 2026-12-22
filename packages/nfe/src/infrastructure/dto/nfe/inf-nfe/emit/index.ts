import { IsOptional, IsString, ValidateNested } from 'class-validator';
import { Choice } from '@nfets/core/application';
import { Type } from 'class-transformer';
import { EnderEmit } from './ender-emit';
import { IdentificacaoAdicional } from '../identificacao-adicional';
import { ContranotaPR } from './contranota-pr';

import type { IdentificacaoAdicional as IIdentificacaoAdicional } from '@nfets/nfe/domain/entities/nfe/inf-nfe/identificacao-adicional';
import type { ContranotaPR as IContranotaPR } from '@nfets/nfe/domain/entities/nfe/inf-nfe/emit/contranota-pr';
import type { Emit as IEmit } from '@nfets/nfe/domain/entities/nfe/inf-nfe/emit';

@Choice<IEmit>({ properties: ['CNPJ', 'CPF'], required: true })
export class Emit implements IEmit {
  @IsOptional()
  @IsString()
  public CNPJ?: string = '' as const;

  @IsOptional()
  @IsString()
  public CPF?: string = '' as const;

  @IsString()
  public xNome!: string;

  @IsOptional()
  @IsString()
  public xFant?: string;

  @ValidateNested()
  @Type(() => EnderEmit)
  public enderEmit!: EnderEmit;

  @IsString()
  public IE!: string;

  @IsOptional()
  @IsString()
  public IEST?: string;

  @IsOptional()
  @IsString()
  public IM?: string;

  @IsOptional()
  @IsString()
  public CNAE?: string;

  @IsString()
  public CRT!: string;

  @IsOptional()
  @IsString()
  public tpRegimeIBSCBS?: string;

  @IsOptional()
  @IsString()
  public ISUFEmit?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => IdentificacaoAdicional)
  public gIdentificacaoAdicional?: IIdentificacaoAdicional;

  @IsOptional()
  @ValidateNested()
  @Type(() => ContranotaPR)
  public gContranotaPR?: IContranotaPR;
}
