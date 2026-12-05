import { Injectable, OnDestroy } from '@angular/core';
import { Observable, ReplaySubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CampaignClockService implements OnDestroy {
    private readonly subject = new ReplaySubject<string>(1);
    private consumers = 0;
    private expired = false;
    private destroyed = false;
    private update?: () => void;
    private interval?: ReturnType<typeof setInterval>;
    private value = '';

    readonly countdown$ = new Observable<string>(subscriber => {
        if (this.destroyed) {
            subscriber.complete();
            return;
        }
        this.consumers++;
        if (this.consumers === 1 && !this.expired) this.update?.();
        const subscription = this.subject.subscribe(subscriber);
        this.schedule();
        return () => {
            subscription.unsubscribe();
            this.consumers--;
            if (this.consumers === 0) this.stop();
        };
    });

    start(): string {
        if (this.destroyed || this.update) {
            if (!this.destroyed && !this.expired && this.consumers === 0) this.update?.();
            return this.value;
        }
        const targetDate = new Date('2025-01-06T09:59:47');
        this.update = () => {
            if (this.destroyed) return;
            const difference = targetDate.getTime() - Date.now();
            if (difference <= 0) {
                this.expired = true;
                this.stop();
                this.value = '00D 00 : 00 : 00';
            } else {
                const days = Math.floor(difference / 86400000);
                const hours = Math.floor(difference % 86400000 / 3600000);
                const minutes = Math.floor(difference % 3600000 / 60000);
                const seconds = Math.floor(difference % 60000 / 1000);
                const parts = [days, hours, minutes, seconds].map(value => value.toString().padStart(2, '0'));
                this.value = parts[0] + 'D ' + parts.slice(1).join(' : ');
            }
            this.subject.next(this.value);
        };
        this.update();
        this.schedule();
        return this.value;
    }

    private schedule(): void {
        if (!this.destroyed && this.consumers > 0 && this.update && !this.expired && this.interval === undefined) {
            this.interval = setInterval(this.update, 1000);
        }
    }

    private stop(): void {
        if (this.interval !== undefined) {
            clearInterval(this.interval);
            this.interval = undefined;
        }
    }

    ngOnDestroy(): void {
        this.destroyed = true;
        this.stop();
        this.update = undefined;
        this.subject.complete();
    }
}
