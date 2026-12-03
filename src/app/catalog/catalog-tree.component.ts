import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoryNode } from './catalog-contracts';
import { categoryPath } from './catalog-category-path';
@Component({
    selector: 'app-catalog-tree', standalone: true, imports: [CommonModule, RouterLink], template: `
 <nav aria-label="Categorias do catálogo"><a routerLink="/catalog" [queryParams]="{q: q}" [attr.aria-current]="selected === null ? 'page' : null">Todas as categorias</a>
 <ng-container *ngTemplateOutlet="branch; context: { $implicit: nodes }"></ng-container>
 <ng-template #branch let-items><ul>@for (node of items; track node.id) {
  <li><div class="node">@if (node.children.length) { <button type="button" [attr.aria-label]="(isOpen(node.id) ? 'Recolher ' : 'Expandir ') + node.name" [attr.aria-expanded]="isOpen(node.id)" (click)="toggle(node.id)">{{ isOpen(node.id) ? '−' : '+' }}</button> }<a routerLink="/catalog" [queryParams]="{categoryId: node.id, q: q}" [attr.aria-current]="selected === node.id ? 'page' : null">{{ node.name }}</a></div>
  @if (node.children.length && isOpen(node.id)) { <ng-container *ngTemplateOutlet="branch; context: { $implicit: node.children }"></ng-container> }
 </li>}</ul></ng-template></nav>`, styles: [`
 nav>a{display:block;margin-bottom:10px}ul{list-style:none;padding:0;margin:0}ul ul{margin-left:15px;padding-left:10px;border-left:1px solid #d8e0e9}.node{display:flex;align-items:baseline;gap:5px;margin:9px 0}a{font-size:13px;line-height:1.5;color:#294c6f;text-decoration:none;overflow-wrap:anywhere}a[aria-current=page]{color:#b74308;font-weight:700}a:hover{text-decoration:underline}button{border:1px solid #d2dce8;background:#fff;color:#005da8;min-width:25px;height:25px;border-radius:4px;cursor:pointer}a:focus-visible,button:focus-visible{outline:3px solid #ef7a26;outline-offset:2px}`]
})
export class CatalogTreeComponent {
    @Input()
    nodes: CategoryNode[] = [];
    @Input()
    selected: number | null = null;
    @Input() q?: string;
    private readonly expanded = new Set<number>();
    private readonly collapsed = new Set<number>();
    isOpen(id: number): boolean {
        return !this.collapsed.has(id) && (this.expanded.has(id) || categoryPath(this.nodes, this.selected).some(node => node.id === id));
    }
    toggle(id: number): void {
        if (this.isOpen(id)) {
            this.expanded.delete(id);
            this.collapsed.add(id);
        }
        else {
            this.expanded.add(id);
            this.collapsed.delete(id);
        }
    }
}
