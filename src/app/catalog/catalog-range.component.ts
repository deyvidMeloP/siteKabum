import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { compareDecimals, decimal } from './catalog-query';
@Component({
    selector: 'app-catalog-range', standalone: true, imports: [ReactiveFormsModule], template: `
  <form [formGroup]="form" (ngSubmit)="submit()">
    <div class="range-inputs">
      <label>Mínimo<input type="text" inputmode="decimal" formControlName="min" [attr.aria-label]="label + ' mínimo'" [placeholder]="minimum ?? 'Sem mínimo'"></label>
      <label>Máximo<input type="text" inputmode="decimal" formControlName="max" [attr.aria-label]="label + ' máximo'" [placeholder]="maximum ?? 'Sem máximo'"></label>
    </div>
    @if (minimum !== null || maximum !== null) { <p class="limits">Disponível: {{ minimum ?? 'não informado' }} a {{ maximum ?? 'não informado' }} {{ unit }}</p> }
    @if (error) { <p class="error" role="alert">{{ error }}</p> }
    <div class="range-actions"><button type="submit">Aplicar {{ label }}</button><button type="button" (click)="clear()">Limpar {{ label }}</button></div>
  </form>`, styles: [`
  .range-inputs{display:flex;gap:8px}.range-inputs label{min-width:0;flex:1;font-size:12px;color:#455363}input{display:block;box-sizing:border-box;width:100%;margin-top:5px;border:1px solid #9aa8b8;border-radius:4px;padding:9px;background:#fff;color:#192e45;font:inherit;font-size:14px}.limits{font-size:11px;line-height:1.5;color:#596574}.range-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}button{padding:6px 8px;border:1px solid #b7c1ce;background:#fff;color:#005da8;border-radius:4px;font:inherit;font-size:12px;cursor:pointer}button:first-child{background:#005da8;color:white;border-color:#005da8}.error{color:#a32d16;font-size:12px}input:focus-visible,button:focus-visible{outline:3px solid #ef7a26;outline-offset:2px}`]
})
export class CatalogRangeComponent implements OnChanges {
    @Input()
    label = 'intervalo';
    @Input()
    minimum: string | null = null;
    @Input()
    maximum: string | null = null;
    @Input()
    selectedMinimum: string | undefined;
    @Input()
    selectedMaximum: string | undefined;
    @Input()
    unit = '';
    @Input()
    scale = 6;
    @Input()
    nonnegative = false;
    @Output()
    applied = new EventEmitter<{
        min?: string;
        max?: string;
    } | undefined>();
    readonly form = new FormGroup({ min: new FormControl('', { nonNullable: true }), max: new FormControl('', { nonNullable: true }) });
    error = '';
    ngOnChanges(): void {
        this.form.setValue({ min: this.selectedMinimum ?? '', max: this.selectedMaximum ?? '' });
        this.error = '';
    }
    submit(): void {
        const values = this.form.getRawValue(), minInput = values.min.trim().replace(',', '.'), maxInput = values.max.trim().replace(',', '.');
        const min = minInput ? decimal(minInput, this.scale, this.nonnegative) : undefined;
        const max = maxInput ? decimal(maxInput, this.scale, this.nonnegative) : undefined;
        if (minInput && min === undefined || maxInput && max === undefined) {
            this.error = 'Informe decimais válidos com até ' + this.scale + ' casas.';
            return;
        }
        if (min !== undefined && max !== undefined && compareDecimals(min, max) > 0) {
            this.error = 'O mínimo deve ser menor ou igual ao máximo.';
            return;
        }
        this.error = '';
        this.applied.emit(min === undefined && max === undefined ? undefined : { ...(min !== undefined ? { min } : {}), ...(max !== undefined ? { max } : {}) });
    }
    clear(): void {
        this.form.reset({ min: '', max: '' });
        this.error = '';
        this.applied.emit(undefined);
    }
}
