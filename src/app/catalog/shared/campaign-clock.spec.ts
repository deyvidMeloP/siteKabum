import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CampaignClockService } from './campaign-clock.service';
import { CatalogCampaignClockComponent } from '../home/catalog-campaign-clock.component';

describe('Relógio compartilhado da campanha', () => {
  let service: CampaignClockService;
  let intervals: jasmine.Spy;
  let cleared: jasmine.Spy;
  const fixtures: Array<{ destroy(): void }> = [];
  const seconds = (text: string) => {
    const [days, hours, minutes, remaining] = text.match(/\d+/g)!.map(Number);
    return days * 86400 + hours * 3600 + minutes * 60 + remaining;
  };
  const consume = () => {
    const values: string[] = [];
    const subscription = service.countdown$.subscribe(value => values.push(value));
    return { values, subscription };
  };
  const advance = (milliseconds: number) => tick(milliseconds);
  const setTime = (date: Date) => {
    const zone = (window as unknown as { Zone: { current: { get(name: string): { setFakeBaseSystemTime(time: number): void; getCurrentTickTime(): number } } } }).Zone;
    const clock = zone.current.get('FakeAsyncTestZoneSpec');
    clock.setFakeBaseSystemTime(date.getTime() - clock.getCurrentTickTime());
  };
  function itWithClock(description: string, body: () => void): void {
    it(description, fakeAsync(() => {
      setTime(new Date(2024, 0, 15, 12));
      intervals = spyOn(window, 'setInterval').and.callThrough();
      cleared = spyOn(window, 'clearInterval').and.callThrough();
      try { body(); } finally {
        fixtures.splice(0).forEach(fixture => fixture.destroy());
        service.ngOnDestroy();
      }
    }));
  }
  const active = () => (service as unknown as { interval?: ReturnType<typeof setInterval> }).interval === undefined ? 0 : 1;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [CampaignClockService] });
    service = TestBed.inject(CampaignClockService);
  });
  afterEach(() => { fixtures.splice(0).forEach(fixture => fixture.destroy()); service.ngOnDestroy(); });
  function clockView() {
    const fixture = TestBed.createComponent(CatalogCampaignClockComponent);
    fixtures.push(fixture); fixture.detectChanges(); return fixture;
  }

  itWithClock('inicializa imediatamente o contador 1 com o formato anterior', () => {
      const consumer = consume();
      expect(service.start()).toMatch(/^\d{2,}D \d{2} : \d{2} : \d{2}$/);
      expect(consumer.values).toEqual([service.start()]);
      expect(intervals).toHaveBeenCalledTimes(1);
    });

  itWithClock('não duplica o agendador 1 em chamadas repetidas', () => {
      const consumer = consume(); service.start(); advance(2500);
      const last = consumer.values.at(-1);
      for (let n = 0; n < 10; n++) { expect(service.start()).toBe(last!); }
      expect(intervals).toHaveBeenCalledTimes(1);
      expect(consumer.values.length).toBe(3);
    });

  itWithClock('avança o contador 1 uma vez por segundo sem reiniciar o prazo', () => {
      const consumer = consume(); const initial = seconds(service.start());
      advance(2000); service.start(); advance(3000);
      expect(consumer.values.length).toBe(6);
      expect(consumer.values.map(seconds)).toEqual([0, 1, 2, 3, 4, 5].map(delta => initial - delta));
    });

  itWithClock('suspende o contador 1 sem consumidores e retoma pelo mesmo prazo', () => {
      const consumer = consume(); const initial = seconds(service.start());
      advance(2000); consumer.subscription.unsubscribe(); expect(active()).toBe(0);
      advance(60000); const next = consume();
      expect(next.values.length).toBe(1); expect(seconds(next.values[0])).toBe(initial - 62);
      expect(service.start()).toBe(next.values[0]); expect(active()).toBe(1);
      advance(1000); expect(seconds(next.values.at(-1)!)).toBe(initial - 63);
    });

  itWithClock('publica zero e encerra o contador 1 no término', () => {
      const consumer = consume(); const target = Date.now() + seconds(service.start()) * 1000;
      setTime(new Date(target - 1000)); advance(1000);
      expect(consumer.values.at(-1)).toBe('00D 00 : 00 : 00'); expect(active()).toBe(0);
      const count = consumer.values.length; advance(10000); service.start();
      expect(consumer.values.length).toBe(count); expect(active()).toBe(0);
    });

  itWithClock('não cria intervalos ao construir o serviço ou apenas assinar', () => {
    consume(); expect(intervals).not.toHaveBeenCalled();
  });

  itWithClock('retorna o valor sem agendar trabalho se não há consumidores', () => {
    const value = service.start(); expect(value).not.toBe(''); expect(intervals).not.toHaveBeenCalled();
    advance(5000); const consumer = consume(); expect(seconds(consumer.values[0])).toBe(seconds(value) - 5);
  });

  itWithClock('compartilha um agendador e os mesmos valores entre vários consumidores', () => {
    const a = consume(), b = consume(); service.start(); service.start(); advance(3000);
    expect(a.values).toEqual(b.values); expect(a.values.length).toBe(4); expect(intervals).toHaveBeenCalledTimes(1);
  });

  itWithClock('reproduz imediatamente o último valor para uma segunda inscrição', () => {
    const a = consume(); service.start(); advance(2000); const b = consume();
    expect(b.values).toEqual([a.values.at(-1)!]); expect(a.values.length).toBe(3);
  });

  itWithClock('não interrompe o consumidor remanescente ao destruir outro', () => {
    const a = consume(), b = consume(); service.start(); a.subscription.unsubscribe();
    const old = a.values.slice(); advance(3000);
    expect(active()).toBe(1); expect(a.values).toEqual(old); expect(b.values.length).toBe(4);
    b.subscription.unsubscribe(); expect(active()).toBe(0);
  });

  itWithClock('libera todos os intervalos quando os últimos consumidores saem', () => {
    const consumers = [consume()]; service.start();
    consumers.forEach(c => c.subscription.unsubscribe()); expect(active()).toBe(0);
    expect(cleared).toHaveBeenCalledTimes(1); advance(60000);
    consumers.forEach(c => expect(c.values.length).toBe(1));
  });

  itWithClock('encerra inscrições e intervalos ao destruir o serviço', () => {
    const consumers = [consume()]; service.start(); service.ngOnDestroy();
    expect(consumers.every(c => c.subscription.closed)).toBeTrue(); expect(active()).toBe(0);
    advance(5000); consumers.forEach(c => expect(c.values.length).toBe(1));
  });

  itWithClock('não recria recursos nem aceita inscrições após destruir o serviço', () => {
    service.ngOnDestroy(); service.start();
    expect(consume().subscription.closed).toBeTrue(); expect(intervals).not.toHaveBeenCalled();
  });

  itWithClock('tolera destruição repetida sem liberar duas vezes o mesmo intervalo', () => {
    consume(); service.start(); service.ngOnDestroy(); service.ngOnDestroy(); expect(cleared).toHaveBeenCalledTimes(1);
  });

  itWithClock('recalcula pelo relógio após uma suspensão longa do navegador', () => {
    const consumer = consume(); const initial = seconds(service.start());
    setTime(new Date(Date.now() + 3600000)); advance(1000);
    expect(seconds(consumer.values.at(-1)!)).toBe(initial - 3601);
  });

  itWithClock('não retoma agendamento para uma oferta expirada enquanto estava sem consumidores', () => {
    const consumer = consume(); service.start(); consumer.subscription.unsubscribe();
    setTime(new Date(2030, 0, 1)); const next = consume();
    expect(next.values).toEqual(['00D 00 : 00 : 00']); expect(active()).toBe(0);
  });

  itWithClock('não publica valor antes da primeira inicialização', () => {
    const consumers = [consume()]; advance(10000);
    consumers.forEach(consumer => expect(consumer.values).toEqual([])); expect(active()).toBe(0);
  });

  itWithClock('atualiza o retorno público sem consumidores sem reiniciar ou agendar', () => {
    const value = seconds(service.start()); advance(5000);
    expect(seconds(service.start())).toBe(value - 5); expect(intervals).not.toHaveBeenCalled();
  });

  itWithClock('ignora um callback retido depois da destruição do serviço', () => {
    const consumer = consume(); service.start();
    const callback = intervals.calls.mostRecent().args[0] as () => void;
    const value = (service as unknown as { value: string }).value; service.ngOnDestroy(); advance(5000); callback();
    expect((service as unknown as { value: string }).value).toBe(value); expect(consumer.values).toEqual([value]);
  });

  itWithClock('formata corretamente a passagem entre dias, horas e minutos', () => {
    const consumer = consume(); const target = Date.now() + seconds(service.start()) * 1000;
    setTime(new Date(target - 86401000)); advance(1000);
    expect(consumer.values.at(-1)).toBe('01D 00 : 00 : 00'); advance(1000);
    expect(consumer.values.at(-1)).toBe('00D 23 : 59 : 59');
    setTime(new Date(target - 61000)); advance(1000);
    expect(consumer.values.at(-1)).toBe('00D 00 : 01 : 00'); advance(1000);
    expect(consumer.values.at(-1)).toBe('00D 00 : 00 : 59');
  });

  itWithClock('mantém um único agendador durante recriações da view da campanha', () => {
    for (let cycle = 0; cycle < 5; cycle++) {
      const fixture = clockView(); expect(active()).toBe(1); advance(1000); fixture.destroy(); expect(active()).toBe(0);
    }
    expect(intervals).toHaveBeenCalledTimes(5);
  });
  itWithClock('compartilha valores entre duas views e mantém o consumidor restante', () => {
    const first = clockView(), second = clockView(); advance(2000); first.detectChanges(); second.detectChanges();
    expect(first.nativeElement.textContent).toBe(second.nativeElement.textContent);
    first.destroy(); expect(active()).toBe(1); advance(1000); second.detectChanges();
    expect(intervals).toHaveBeenCalledTimes(1); second.destroy(); expect(active()).toBe(0);
  });
  itWithClock('preserva o prazo entre saída e retorno à Home sem atualizar view destruída', () => {
    const first = clockView(); advance(1000); first.detectChanges();
    const oldText = first.nativeElement.textContent; const initial = seconds(service.start()); first.destroy();
    advance(2000); const next = clockView();
    expect(seconds(service.start())).toBe(initial - 2);
    expect(first.nativeElement.textContent).toBe(oldText); expect(active()).toBe(1); next.destroy();
  });
});
