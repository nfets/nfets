import {
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Prod } from './prod';

import { Imposto } from './imposto';
import { Devol } from './imposto-devol';
import { ObsItem } from './obs-item';
import { DFeReferenciado } from './dfe-referenciado';
import { DetPagAntecipado } from './pag-antecipado';

import type {
  Det as IDet,
  DetAttributes as IDetAttributes,
} from '@nfets/nfe/domain/entities/nfe/inf-nfe/det';
import type { Devol as IDevol } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/imposto-devol';
import type { Prod as IProd } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/prod';
import type { Imposto as IImposto } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/imposto';
import type { ObsItem as IObsItem } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/obs-item';
import type { DFeReferenciado as IDFeReferenciado } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/dfe-referenciado';
import type { DetPagAntecipado as IDetPagAntecipado } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/pag-antecipado';
import { type DecimalValue, TransformDecimal } from '@nfets/core';

export class DetAttributes implements IDetAttributes {
  @IsString()
  public nItem!: string;
}

export class Det implements IDet {
  @IsObject()
  @ValidateNested()
  @Type(() => DetAttributes)
  declare $: IDetAttributes;

  @ValidateNested()
  @Type(() => Prod)
  public prod!: IProd;

  @IsOptional()
  @ValidateNested()
  @Type(() => Imposto)
  public imposto?: IImposto;

  @IsOptional()
  @ValidateNested()
  @Type(() => Devol)
  public impostoDevol?: IDevol;

  @IsOptional()
  @IsString()
  public infAdProd?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => ObsItem)
  public obsItem?: IObsItem;

  @IsOptional()
  @TransformDecimal({ fixed: 2 })
  public vItem?: DecimalValue;

  @IsOptional()
  @ValidateNested()
  @Type(() => DFeReferenciado)
  public DFeReferenciado?: IDFeReferenciado;

  @IsOptional()
  @ValidateNested()
  @Type(() => DetPagAntecipado)
  public gPagAntecipado?: IDetPagAntecipado;
}
