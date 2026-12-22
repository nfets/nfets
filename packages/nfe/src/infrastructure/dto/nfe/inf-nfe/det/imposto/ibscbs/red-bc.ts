import { RedBC as IRedBC } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/imposto/ibscbs/red-bc';
import { IsOptional, IsString } from 'class-validator';

export class RedBC implements IRedBC {
  @IsOptional()
  @IsString()
  public vRedBCIBS?: string;

  @IsOptional()
  @IsString()
  public vRedBCCBS?: string;
}
