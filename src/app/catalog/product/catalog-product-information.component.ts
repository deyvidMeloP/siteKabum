import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { ProductAttribute } from '../catalog-contracts';
import { CatalogDecimalPipe } from './catalog-decimal.pipe';
@Component({
    selector: 'app-catalog-product-information', standalone: true, imports: [CatalogDecimalPipe],
    template: `<section  #specifications id="product-specifications" class="attributes" tabindex="-1"><h2>Características técnicas</h2>
        @if (attributes.length) { <dl>@for (attribute of attributes; track attribute.attributeId) { <div><dt>{{ attribute.name }}</dt><dd>
            @if (attribute.type === 'enum') { @for (value of attribute.values; track value.optionId) { <span>{{ value.label }}{{ $last ? '' : ', ' }}</span> } }
            @else if (attribute.type === 'number') { {{ attribute.value | catalogDecimal }} {{ attribute.unit }} }
            @else { {{ attribute.value }} }
        </dd></div> }</dl> } @else { <p>Especificações técnicas não informadas.</p> }
    </section><section  #descriptionSection id="product-description" class="description" tabindex="-1"><h2>Descrição do produto</h2><p>{{ description || 'Descrição não informada para este produto.' }}</p></section>`,
    styles: [`:host { display: block; }section { padding: 28px; background: white; border: 1px solid #e0e5e9; border-radius: 8px; margin-top: 24px; scroll-margin-top: 100px; }h2 { font-size: 22px; margin: 0 0 24px; color: #005da8; border-left: 4px solid #ff6500; padding-left: 12px; }dl { margin: 0; }dl>div { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,2fr); border-bottom: 1px solid #e2e7ec; }dl>div:nth-child(odd) { background: #f5f7f9; }dt,dd { margin: 0; padding: 16px; font-size: 14px; line-height: 1.7; overflow-wrap: anywhere; white-space: pre-wrap; }dt { font-weight: 700; }p { line-height: 1.8; font-size: 14px; white-space: pre-wrap; overflow-wrap: anywhere; }section:focus { outline: 2px solid #0060b1; }@media(max-width:767px) { section { padding: 20px 16px; }h2 { font-size: 19px; }dt,dd { padding: 12px 8px; font-size: 13px; } }`]
})
export class CatalogProductInformationComponent {
    @ViewChild('specifications')
    private specifications?: ElementRef<HTMLElement>;
    @ViewChild('descriptionSection')
    private descriptionSection?: ElementRef<HTMLElement>;
    goTo(section: 'specifications' | 'description'): void {
        const element = (section === 'specifications' ? this.specifications : this.descriptionSection)?.nativeElement;
        element?.scrollIntoView({ block: 'start' });
        element?.focus({ preventScroll: true });
    }
    @Input()
    attributes: readonly ProductAttribute[] = [];
    @Input()
    description: string | null = null;
}
