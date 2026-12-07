import type { DanfeFieldCell } from '@nfets/nfe/domain/entities/printable-documents/nfe';

import { Header } from './header';

export class RtcHeader extends Header {
  private static readonly WEIGHT_SCALE = 200;

  protected readonly crt: Record<string, string> = {
    '1': '1 - SIMPLES NACIONAL',
    '2': '2 - SIMPLES NACIONAL - EXCESSO DE SUBLIMITE',
    '3': '3 - REGIME NORMAL',
    '4': '4 - MEI',
  };

  protected readonly tpRegimeIBSCBS: Record<string, string> = {
    '1': '1 - SIMPLES NACIONAL (CRT=1 OU 2) COM OPÇÃO PELO REGIME REGULAR DO IBS E DA CBS',
    '2': '2 - REGIME NORMAL COM OPÇÃO PENDENTE PELO SIMPLES NACIONAL (CRT=1), SEM REGIME REGULAR DO IBS E DA CBS',
    '3': '3 - REGIME NORMAL COM OPÇÃO PENDENTE PELO SIMPLES NACIONAL (CRT=2, EXCESSO DE SUBLIMITE), SEM REGIME REGULAR DO IBS E DA CBS',
    '4': '4 - REGIME NORMAL COM OPÇÃO PENDENTE PELO SIMPLES NACIONAL (CRT=1 OU 2), COM REGIME REGULAR DO IBS E DA CBS',
  };

  protected ibsApurationRegime(): string | undefined {
    const { tpRegimeIBSCBS } = this.infNFe.emit;
    if (!tpRegimeIBSCBS) return void 0;
    return this.format.sanitize(
      this.tpRegimeIBSCBS[tpRegimeIBSCBS] ?? tpRegimeIBSCBS,
    );
  }

  protected compactWeight(label: string, value: string): number {
    const content = Math.max(
      this.fields.widthOf(label, { size: this.fields.labelSize }),
      this.fields.widthOf(value, { size: this.fields.valueSize }),
    );
    const outer = content + this.fields.padding * 2;
    return Math.ceil(
      (outer * RtcHeader.WEIGHT_SCALE) / this.context.contentWidth,
    );
  }

  protected registrationRows(): DanfeFieldCell[][] {
    const { emit } = this.infNFe;
    const regime = this.ibsApurationRegime();
    const crtLabel = 'CÓDIGO DO REGIME TRIBUTÁRIO';
    const crtValue = this.crt[emit.CRT] ?? emit.CRT;
    const crtWeight = regime ? this.compactWeight(crtLabel, crtValue) : 1;
    const crt: DanfeFieldCell = {
      label: crtLabel,
      value: crtValue,
      weight: crtWeight,
    };

    const identity: DanfeFieldCell[] = [
      {
        label: 'INSCRIÇÃO ESTADUAL',
        value: this.format.blank(emit.IE),
        weight: 34,
      },
      {
        label: 'INSCRIÇÃO ESTADUAL DO SUBSTITUTO TRIBUTÁRIO',
        value: this.format.blank(emit.IEST),
        weight: 40,
      },
      {
        label: 'CNPJ / CPF',
        value: this.format.blank(this.format.document(emit.CNPJ, emit.CPF)),
        weight: 36,
      },
    ];

    const regimeRow = regime
      ? [
          crt,
          {
            label: 'TIPO DE REGIME DE APURAÇÃO DO IBS E DA CBS',
            value: regime,
            weight: RtcHeader.WEIGHT_SCALE - crtWeight,
          },
        ]
      : [crt];

    return [identity, regimeRow];
  }
}
