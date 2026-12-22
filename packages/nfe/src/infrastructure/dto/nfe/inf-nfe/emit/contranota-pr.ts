import { ContranotaPR as IContranotaPR } from '@nfets/nfe/domain/entities/nfe/inf-nfe/emit/contranota-pr';
import { IsOptional, IsString } from 'class-validator';

export class ContranotaPR implements IContranotaPR {
  @IsOptional()
  @IsString()
  public cIndOpCN?: string;
}
