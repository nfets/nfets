import type { NfeTransmitterOptions } from '@nfets/nfe/domain';

import { EventPipeline } from './event-pipeline';
import type {
  DetEventoManifestacao,
  EventoManifestacao,
} from '@nfets/nfe/domain/entities/events/manifestacao';
import type {
  PipelineEventLoteResponse,
  PipelineEventResponse,
} from '@nfets/nfe/domain/entities/services/evento';
import { left, NFeTsError, right } from '@nfets/core';
import events from '@nfets/nfe/services/events';

export class NfeManifestacaoPipeline extends EventPipeline {
  public async execute(
    payload: EventoManifestacao,
    options: Pick<NfeTransmitterOptions, 'tpAmb'>,
  ) {
    const eventOrLeft = await this.event<DetEventoManifestacao>(
      payload.tpEvento,
      this.infEvento(payload),
      options,
    );
    if (eventOrLeft.isLeft()) return eventOrLeft;

    const evento = eventOrLeft.value;
    const version = events[payload.tpEvento].version;

    const responseOrLeft =
      await this.transmitter.recepcaoEvento<DetEventoManifestacao>({
        idLote: payload.idLote ?? new Date().getTime().toString().slice(0, 15),
        evento,
      });
    if (responseOrLeft.isLeft()) return responseOrLeft;

    const response = responseOrLeft.value;
    const retEvento = response.retEnvEvento.retEvento;
    if (!retEvento)
      return left(new NFeTsError('Evento de manifestação não retornado'));

    const xml = await this.protocol(
      this.versionedEvent(evento, version),
      retEvento,
      version,
    );

    return right({ xml, response } satisfies PipelineEventResponse);
  }

  public async executeLote(
    payloads: EventoManifestacao[],
    options: Pick<NfeTransmitterOptions, 'tpAmb'>,
  ) {
    const eventos = [];
    for (const payload of payloads) {
      const eventOrLeft = await this.event<DetEventoManifestacao>(
        payload.tpEvento,
        this.infEvento(payload),
        options,
      );
      if (eventOrLeft.isLeft()) return eventOrLeft;
      eventos.push(eventOrLeft.value);
    }

    const responseOrLeft =
      await this.transmitter.recepcaoEventoLote<DetEventoManifestacao>({
        idLote: new Date().getTime().toString().slice(0, 15),
        evento: eventos,
      });
    if (responseOrLeft.isLeft()) return responseOrLeft;

    const response = responseOrLeft.value;
    const retEventos = response.retEnvEvento.retEvento ?? [];
    const items = await Promise.all(
      eventos.map(async (evento) => {
        const { chNFe, tpEvento } = evento.infEvento;
        const retEvento = retEventos.find(
          (ret) => ret.infEvento.chNFe === chNFe,
        );
        if (!retEvento) return { chNFe };

        const version = events[tpEvento].version;
        const xml = await this.protocol(
          this.versionedEvent(evento, version),
          retEvento,
          version,
        );
        return { chNFe, xml, retEvento };
      }),
    );

    return right({
      events: items,
      response,
    } satisfies PipelineEventLoteResponse);
  }

  private infEvento(payload: EventoManifestacao) {
    return {
      chNFe: payload.chNFe,
      dhEvento: payload.dhEvento ?? new Date().toISOString(),
      detEvento: payload.xJust ? { xJust: payload.xJust } : {},
      nSeqEvento: payload.nSeqEvento ?? 1,
      identification: payload.identification,
      cOrgao: '91' as const,
    };
  }
}
