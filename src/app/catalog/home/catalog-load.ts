import { Observable, catchError, map, of, startWith } from 'rxjs';
import { catalogError } from '../catalog-api.service';

export interface CatalogLoad<T> {
    status: 'loading' | 'ready' | 'error';
    data: T | null;
    error: string;
}

export function loadCatalog<T>(source: Observable<T>): Observable<CatalogLoad<T>> {
    return source.pipe(
        map(data => ({ status: 'ready' as const, data, error: '' })),
        catchError(error => of({ status: 'error' as const, data: null, error: catalogError(error) })),
        startWith({ status: 'loading' as const, data: null, error: '' })
    );
}
