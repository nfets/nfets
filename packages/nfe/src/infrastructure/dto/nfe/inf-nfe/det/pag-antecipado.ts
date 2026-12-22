import {
  DetPagAntecipado as IDetPagAntecipado,
  RefNFeItem as IRefNFeItem,
} from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/pag-antecipado';
import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class RefNFeItem implements IRefNFeItem {
  @IsString()
  public refNFe!: string;
}

export class DetPagAntecipado implements IDetPagAntecipado {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RefNFeItem)
  public gRefNFe?: IRefNFeItem[];
}
