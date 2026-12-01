import { NavbarComponent } from './components/navbar/navbar.component';

describe('Retorno à navegação legada antes da inicialização', () => {
 function create(): NavbarComponent { const component=Object.create(NavbarComponent.prototype) as NavbarComponent;component.intervalId=17;return component; }
 it('limpa estado e intervalo mesmo sem instâncias Swiper', () => { const component=create();const clear=spyOn(window,'clearInterval');expect(()=>component.leave()).not.toThrow();expect(component.cont).toBe(0);expect(component.contSection).toBe(0);expect(component.contSubsection).toBe(0);expect(clear).toHaveBeenCalledWith(17); });
 it('reposiciona cada instância viva uma vez', () => { const component=create();const instances=[0,1,2].map(()=>({destroyed:false,slideTo:jasmine.createSpy('slideTo')}));[component.swiperSection,component.swiper,component.swiperParent]=instances;component.leave();for(const instance of instances)expect(instance.slideTo).toHaveBeenCalledOnceWith(0); });
 it('não acessa instâncias destruídas durante a saída', () => { const component=create();const instance={destroyed:true,slideTo:jasmine.createSpy('slideTo')};component.swiperSection=instance;component.swiper=instance;component.swiperParent=instance;component.leave();expect(instance.slideTo).not.toHaveBeenCalled(); });
});
