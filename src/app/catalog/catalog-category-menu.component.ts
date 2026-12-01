import { Component, DestroyRef, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CategoryNode } from './catalog-contracts';
import { categoryPath } from './catalog-category-path';

@Component({
    selector: 'app-catalog-category-menu',
    standalone: true,
    imports: [FormsModule, RouterLink],
    templateUrl: './catalog-category-menu.component.html',
    styleUrl: './catalog-category-menu.component.css'
})
export class CatalogCategoryMenuComponent implements OnDestroy {
    @Input() nodes: CategoryNode[] = [];
    @Input() selectedId: number | null = null;
    @Input() status: 'loading' | 'ready' | 'error' = 'loading';
    @Input() error = '';
    @Output() retry = new EventEmitter<void>();
    @Output() openChange = new EventEmitter<boolean>();
    @ViewChild('dialog', { static: true }) private dialog!: ElementRef<HTMLDialogElement>;
    @ViewChild('heading', { static: true }) private heading!: ElementRef<HTMLElement>;
    private readonly scroll = inject(ScrollStrategyOptions).block();
    private trigger?: HTMLElement;
    private opened = false;
    path: CategoryNode[] = [];
    term = '';

    constructor() {
        inject(BreakpointObserver).observe('(max-width: 1020px)').pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe(() => this.close());
    }

    get current(): CategoryNode | undefined {
        return this.path.at(-1);
    }

    get children(): CategoryNode[] {
        return this.current?.children ?? this.nodes;
    }

    get matches(): { node: CategoryNode; trail: string }[] {
        const term = this.term.trim().toLocaleLowerCase();
        if (!term) return [];
        const stack = this.nodes.map(node => ({ node, ancestors: [] as string[] }));
        const matches: { node: CategoryNode; trail: string }[] = [];
        for (let index = 0; index < stack.length; index++) {
            const { node, ancestors } = stack[index];
            if (node.name.toLocaleLowerCase().includes(term)) matches.push({ node, trail: ancestors.join(' / ') });
            stack.push(...node.children.map(child => ({ node: child, ancestors: [...ancestors, node.name] })));
        }
        return matches;
    }

    open(trigger: HTMLElement, term = ''): void {
        if (this.dialog.nativeElement.open) return;
        this.trigger = trigger;
        this.opened = true;
        this.term = term;
        this.path = categoryPath(this.nodes, this.selectedId).slice(0, -1);
        this.scroll.enable();
        this.dialog.nativeElement.showModal();
        this.openChange.emit(true);
    }

    explore(node: CategoryNode): void {
        if (!node.children.length) return;
        this.path = categoryPath(this.nodes, node.id);
        this.term = '';
        this.heading.nativeElement.focus();
    }

    back(): void {
        this.path = this.path.slice(0, -1);
        this.term = '';
        this.heading.nativeElement.focus();
    }

    root(): void {
        this.path = [];
        this.term = '';
        this.heading.nativeElement.focus();
    }

    close(): void {
        if (!this.dialog?.nativeElement.open) return;
        this.dialog.nativeElement.close();
        this.finishClose();
    }

    finishClose(): void {
        if (this.dialog.nativeElement.open || !this.opened) return;
        this.opened = false;
        this.scroll.disable();
        this.path = [];
        this.term = '';
        this.openChange.emit(false);
        this.trigger?.isConnected && this.trigger.focus();
        this.trigger = undefined;
    }

    dismiss(event: MouseEvent): void {
        if (event.target === this.dialog.nativeElement) this.close();
    }

    ngOnDestroy(): void {
        this.close();
        this.scroll.disable();
    }
}
