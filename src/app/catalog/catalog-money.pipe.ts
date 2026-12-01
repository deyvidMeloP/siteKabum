import { Pipe, PipeTransform } from '@angular/core';
@Pipe({ name: 'catalogMoney', standalone: true })
export class CatalogMoneyPipe implements PipeTransform {
    transform(amount: string | null | undefined): string {
        if (typeof amount !== 'string' || !/^(0|[1-9][0-9]*)(\.[0-9]{1,2})?$/.test(amount))
            return 'Preço indisponível';
        const [whole, fraction = ''] = amount.split('.');
        return 'R$ ' + whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + fraction.padEnd(2, '0');
    }
}
