import type { DanfeOptions } from './nfe';

export interface PrintableDocument {
  options: Partial<DanfeOptions>;
  build(xml: string): Promise<unknown>;
  end(): void;
}
