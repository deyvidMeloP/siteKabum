import { ElementRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import { Subject } from 'rxjs';
import { CatalogCategoryMenuComponent } from './catalog-category-menu.component';
import { CategoryNode } from './catalog-contracts';
import { exampleTree } from './catalog-test-fixtures';
import { categoryPath } from './catalog-category-path';

describe('Navegação hierárquica de departamentos', () => {
    let fixture: ComponentFixture<CatalogCategoryMenuComponent>;
    let component: CatalogCategoryMenuComponent;
    let breakpoint: Subject<BreakpointState>;
    let scroll: { enable: jasmine.Spy; disable: jasmine.Spy };
    let trigger: HTMLButtonElement;
    let dialog: HTMLDialogElement;

    beforeEach(() => {
        breakpoint = new Subject();
        scroll = { enable: jasmine.createSpy(), disable: jasmine.createSpy() };
        TestBed.configureTestingModule({ imports: [CatalogCategoryMenuComponent, RouterTestingModule], providers: [
            { provide: BreakpointObserver, useValue: { observe: () => breakpoint } },
            { provide: ScrollStrategyOptions, useValue: { block: () => scroll } }
        ] });
        fixture = TestBed.createComponent(CatalogCategoryMenuComponent);
        component = fixture.componentInstance;
        component.nodes = structuredClone(exampleTree);
        component.status = 'ready';
        document.body.appendChild(fixture.nativeElement);
        fixture.detectChanges();
        trigger = document.createElement('button');
        trigger.textContent = 'Departamentos';
        document.body.appendChild(trigger);
        dialog = fixture.nativeElement.querySelector('dialog');
    });

    afterEach(() => {
        fixture.destroy();
        trigger.remove();
    });

    function open(): void {
        trigger.focus();
        component.open(trigger);
        fixture.detectChanges();
    }

    it('abre diálogo nativo e bloqueia rolagem', () => {
        open();
        expect(dialog.open).toBeTrue();
        expect(dialog.matches(':modal')).toBeTrue();
        expect(scroll.enable).toHaveBeenCalledTimes(1);
    });

    it('não reinicializa nem duplica recursos ao abrir duas vezes', () => {
        open();
        component.open(trigger);
        expect(scroll.enable).toHaveBeenCalledTimes(1);
    });

    it('retorna o foco ao acionador e libera a rolagem', () => {
        open();
        component.close();
        expect(dialog.open).toBeFalse();
        expect(document.activeElement).toBe(trigger);
        expect(scroll.disable).toHaveBeenCalled();
    });

    it('emite fechamento uma vez mesmo com evento nativo atrasado', () => {
        const emit = spyOn(component.openChange, 'emit');
        open();
        component.close();
        component.finishClose();
        expect(emit.calls.allArgs()).toEqual([[true], [false]]);
    });

    it('preserva nova abertura quando o close anterior chega atrasado', () => {
        open();
        component.close();
        component.open(trigger, 'Gamer');
        component.finishClose();
        expect(dialog.open).toBeTrue();
        expect(component.term).toBe('Gamer');
    });

    it('reconstrói o contexto selecionado por ID', () => {
        component.selectedId = 211;
        open();
        expect(component.path.map(node => node.id)).toEqual([200, 210]);
        expect(fixture.nativeElement.querySelector('a[aria-current="page"]').getAttribute('href')).toContain('categoryId=211');
    });

    it('abre o catálogo de pais e folhas sem parâmetros antigos', () => {
        open();
        const parent: HTMLAnchorElement = fixture.nativeElement.querySelector('[data-category-id="100"]');
        expect(parent.getAttribute('href')).toBe('/catalog?categoryId=100');
        component.explore(component.nodes[0]);
        fixture.detectChanges();
        const leaf: HTMLAnchorElement = fixture.nativeElement.querySelector('[data-category-id="120"]');
        expect(leaf.getAttribute('href')).toBe('/catalog?categoryId=120');
        expect(leaf.getAttribute('href')).not.toContain('facets');
    });

    it('permite ver todos os produtos de uma categoria intermediária', () => {
        open();
        component.explore(component.nodes[0]);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.all-products').getAttribute('href')).toBe('/catalog?categoryId=100');
    });

    it('explora mais de três níveis e permite voltar até a raiz', () => {
        open();
        const deep = categoryPath(component.nodes, 114);
        for (const node of deep.slice(0, -1)) component.explore(node);
        fixture.detectChanges();
        expect(component.path.length).toBe(5);
        expect(component.children.map(node => node.id)).toEqual([114]);
        component.back();
        expect(component.current?.id).toBe(112);
        component.root();
        expect(component.path).toEqual([]);
        expect(component.children).toBe(component.nodes);
    });

    it('move foco para o título ao mudar de nível', () => {
        open();
        component.explore(component.nodes[0]);
        expect(document.activeElement?.id).toBe('category-menu-heading');
        component.back();
        expect(document.activeElement?.id).toBe('category-menu-heading');
    });

    it('não cria painel vazio para folha', () => {
        const leaf = component.nodes[0].children.find(node => node.id === 120)!;
        component.explore(leaf);
        expect(component.path).toEqual([]);
    });

    it('incorpora categorias recebidas sem convenção de IDs', () => {
        const node: CategoryNode = { id: 987654, name: 'Categoria nova', parentId: null, slug: 'nova', displayOrder: 9, children: [] };
        component.nodes = [...component.nodes, node];
        open();
        expect(fixture.nativeElement.querySelector('[data-category-id="987654"]').textContent).toContain('Categoria nova');
    });

    it('distingue nomes iguais pelo caminho e ID', () => {
        component.term = 'Gamer';
        expect(component.matches.map(match => match.node.id)).toEqual([211, 251]);
        expect(component.matches.map(match => match.trail)).toEqual(['Computadores / Notebooks', 'Computadores / Desktops']);
    });

    it('aceita acentos, porcentagem e nomes extensos sem mudar IDs', () => {
        component.nodes[0].name = 'Áudio % / 東京 😀 ' + 'Categoria longa '.repeat(30);
        component.open(trigger, '東京');
        fixture.detectChanges();
        expect(component.matches[0].node.id).toBe(100);
        expect(fixture.nativeElement.querySelector('[data-category-id="100"]').getAttribute('href')).toContain('categoryId=100');
    });

    it('informa busca de categoria sem resultados', () => {
        component.open(trigger, 'inexistente');
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('0 categorias encontradas');
    });

    it('trata árvore vazia sem bloquear o catálogo geral', () => {
        component.nodes = [];
        open();
        expect(fixture.nativeElement.textContent).toContain('Nenhum departamento disponível');
        expect(fixture.nativeElement.querySelector('.all-products').getAttribute('href')).toBe('/catalog');
    });

    it('apresenta carregamento independente de vazio', () => {
        component.status = 'loading';
        open();
        expect(fixture.nativeElement.querySelector('[role="status"]').textContent).toContain('Carregando');
        expect(fixture.nativeElement.querySelector('.all-products')).toBeNull();
    });

    it('oferece recuperação explícita de erro', () => {
        component.status = 'error';
        component.error = 'Falha experimental';
        const retry = spyOn(component.retry, 'emit');
        open();
        (fixture.nativeElement.querySelector('[role="alert"] button') as HTMLButtonElement).click();
        expect(retry).toHaveBeenCalledTimes(1);
        expect(fixture.nativeElement.textContent).toContain('Falha experimental');
    });

    it('fecha e limpa caminho ao cruzar o breakpoint', () => {
        open();
        component.explore(component.nodes[0]);
        breakpoint.next({ matches: true, breakpoints: {} });
        expect(dialog.open).toBeFalse();
        expect(component.path).toEqual([]);
    });

    it('fecha por Escape pelo cancel nativo', () => {
        open();
        dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
        expect(dialog.open).toBeFalse();
    });

    it('fecha somente clique no backdrop, preservando clique no conteúdo', () => {
        open();
        fixture.nativeElement.querySelector('.menu-tools').click();
        expect(dialog.open).toBeTrue();
        dialog.click();
        expect(dialog.open).toBeFalse();
    });

    it('libera diálogo e inscrição de layout na destruição', () => {
        open();
        expect(breakpoint.observed).toBeTrue();
        fixture.destroy();
        expect(dialog.open).toBeFalse();
        expect(breakpoint.observed).toBeFalse();
        expect(scroll.disable).toHaveBeenCalled();
    });
});
