import { IdentificacaoAdicional as IIdentificacaoAdicional } from '@nfets/nfe/domain/entities/nfe/inf-nfe/identificacao-adicional';
import { IsOptional, IsString } from 'class-validator';

export class IdentificacaoAdicional implements IIdentificacaoAdicional {
  @IsOptional()
  @IsString()
  public CPFAdicional?: string;

  @IsOptional()
  @IsString()
  public CNPJAdicional?: string;
}
