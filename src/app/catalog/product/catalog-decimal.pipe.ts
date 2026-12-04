import { Pipe, PipeTransform } from '@angular/core';
@Pipe({ name: 'catalogDecimal', standalone: true })
export class CatalogDecimalPipe implements PipeTransform {
    transform(value: string | null | undefined): string {
        if (typeof value !== 'string' || !/^-?(0|[1-9][0-9]*)(\.[0-9]+)?$/.test(value))
            return 'Não informado';
        const [whole, fraction] = value.split('.');
        return whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (fraction === undefined ? '' : ',' + fraction);
    }
}
