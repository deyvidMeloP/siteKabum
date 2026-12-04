import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { defer } from 'rxjs';
import { KabumServiceService } from '../../services/kabum-service.service';

@Component({
    selector: 'app-catalog-campaign-clock', standalone: true, imports: [AsyncPipe],
    template: `@if (countdown$ | async; as time) {
        <span class="campaign-clock" [attr.data-expired]="time === '00D 00 : 00 : 00'">
            @if (time === '00D 00 : 00 : 00') { Campanha encerrada }
            @else { Prazo da campanha: <strong>{{ time }}</strong> }
        </span>
    }`,
    styles: [`.campaign-clock { font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; } strong { white-space: nowrap; }`]
})
export class CatalogCampaignClockComponent {
    private readonly timers = inject(KabumServiceService);
    readonly countdown$ = defer(() => {
        this.timers.accountant_Time1();
        return this.timers.offerTime1$;
    });
}
