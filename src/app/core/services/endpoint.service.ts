import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, combineLatest, of } from 'rxjs';
import { map, tap, catchError, shareReplay } from 'rxjs/operators';
import {
  Endpoint,
  EndpointGroup,
  PostmanCollection,
  COUNTRIES,
  CountryCode
} from '../models/api.models';
import { PostmanTransformerService } from './postman-transformer.service';
import { TranslationService } from './translation.service';

@Injectable({
  providedIn: 'root'
})
export class EndpointService {
  /** Clave de sessionStorage donde se recuerda el país elegido. */
  private static readonly COUNTRY_STORAGE_KEY = 'javacash-docs-country';

  private endpointsSubject = new BehaviorSubject<Endpoint[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private currentCountrySubject = new BehaviorSubject<CountryCode>(
    this.readStoredCountry()
  );

  endpoints$ = this.endpointsSubject.asObservable();
  loading$ = this.loadingSubject.asObservable();
  currentCountry$ = this.currentCountrySubject.asObservable();

  private endpointsCache = new Map<string, Endpoint[]>();

  constructor(
    private http: HttpClient,
    private transformer: PostmanTransformerService,
    private translationService: TranslationService
  ) {}

  /**
   * Carga endpoints para un país específico
   */
  loadEndpointsForCountry(country: CountryCode): Observable<Endpoint[]> {
    const cacheKey = country;
    
    // Verificar caché
    if (this.endpointsCache.has(cacheKey)) {
      const cached = this.endpointsCache.get(cacheKey)!;
      // Solo publica si sigue siendo el país actual: una carga rezagada no
      // debe pisar los endpoints del país que el usuario está viendo.
      if (this.currentCountrySubject.value === country) {
        this.endpointsSubject.next(cached);
      }
      return of(cached);
    }

    this.loadingSubject.next(true);

    // Cargar ambas colecciones: PayIn y PayOut
    const payinPath = this.getCollectionPath(country, 'payin');
    const payoutPath = this.getCollectionPath(country, 'payout');

    return combineLatest([
      this.loadCollection(payinPath, 'payin'),
      this.loadCollection(payoutPath, 'payout')
    ]).pipe(
      map(([payinEndpoints, payoutEndpoints]) => {
        return [...payinEndpoints, ...payoutEndpoints];
      }),
      tap(endpoints => {
        // Si el país cambió mientras cargaba, se descarta esta respuesta para
        // no reemplazar los endpoints del país que el usuario está viendo.
        if (this.currentCountrySubject.value !== country) {
          return;
        }
        this.endpointsCache.set(cacheKey, endpoints);
        this.endpointsSubject.next(endpoints);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        console.error('Error loading endpoints:', error);
        this.loadingSubject.next(false);
        return of([]);
      }),
      shareReplay(1)
    );
  }

  /**
   * Carga una colección de Postman y la transforma
   */
  private loadCollection(path: string, category: 'payin' | 'payout'): Observable<Endpoint[]> {
    return this.http.get<PostmanCollection>(path).pipe(
      map(collection => {
        const groups = this.transformer.transformCollection(collection, category);
        return groups.flatMap(group => group.endpoints);
      }),
      catchError(error => {
        console.error(`Error loading ${category} collection:`, error);
        return of([]);
      })
    );
  }

  /**
   * Obtiene ruta de la colección según país y tipo
   */
  private readonly countryNames: Record<CountryCode, string> = {
    ARG: 'Argentina',
    ECU: 'Ecuador',
    DOM: 'Republica_Dominica',
    CHL: 'Chile',
    GTM: 'Guatemala',
    PER: 'Peru'
  };

  private getCollectionPath(country: CountryCode, type: 'payin' | 'payout'): string {
    const countryName = this.countryNames[country];
    const typeName = type === 'payin' ? 'Payin' : 'PayOut';
    return `assets/data/endpoints/${countryName}_-_${typeName}_postman_collection.json`;
  }

  /**
   * Obtiene endpoint por ID
   */
  getEndpointById(id: string): Observable<Endpoint | undefined> {
    return this.endpoints$.pipe(
      map(endpoints => endpoints.find(e => e.id === id))
    );
  }

  /**
   * Filtra endpoints por categoría
   */
  getEndpointsByCategory(category: 'payin' | 'payout'): Observable<Endpoint[]> {
    return this.endpoints$.pipe(
      map(endpoints => endpoints.filter(e => e.category === category))
    );
  }

  /**
   * Agrupa endpoints por categoría
   */
  getEndpointGroups(): Observable<EndpointGroup[]> {
    return this.endpoints$.pipe(
      map(endpoints => {
        const payinEndpoints = endpoints.filter(e => e.category === 'payin');
        const payoutEndpoints = endpoints.filter(e => e.category === 'payout');

        const groups: EndpointGroup[] = [];

        if (payinEndpoints.length > 0) {
          groups.push({
            name: 'PayIn',
            nameKey: 'endpoint.groups.payinName',
            description: this.translationService.translate('endpoint.groups.payin'),
            endpoints: payinEndpoints,
            icon: 'arrow-down-circle'
          });
        }

        if (payoutEndpoints.length > 0) {
          groups.push({
            name: 'PayOut',
            nameKey: 'endpoint.groups.payoutName',
            description: this.translationService.translate('endpoint.groups.payout'),
            endpoints: payoutEndpoints,
            icon: 'arrow-up-circle'
          });
        }

        return groups;
      })
    );
  }

  /**
   * Establece país actual y lo recuerda en sessionStorage para que la
   * elección sobreviva a un recargo de la página.
   */
  setCurrentCountry(country: CountryCode): void {
    this.persistCountry(country);
    this.currentCountrySubject.next(country);
    this.loadEndpointsForCountry(country).subscribe();
  }

  /**
   * Obtiene país actual
   */
  getCurrentCountry(): CountryCode {
    return this.currentCountrySubject.value;
  }

  /**
   * País recordado en sessionStorage; valida contra los países soportados y
   * cae a Argentina si no hay nada válido.
   */
  private readStoredCountry(): CountryCode {
    try {
      const stored = sessionStorage.getItem(EndpointService.COUNTRY_STORAGE_KEY);
      if (stored && stored in COUNTRIES) {
        return stored as CountryCode;
      }
    } catch {
      // sessionStorage puede no estar disponible (modo privado/SSR).
    }
    return 'ARG';
  }

  private persistCountry(country: CountryCode): void {
    try {
      sessionStorage.setItem(EndpointService.COUNTRY_STORAGE_KEY, country);
    } catch {
      // Ignorar si el almacenamiento no está disponible.
    }
  }

  /**
   * Traduce el segmento de país de la URL (`/arg/api/...`) a un CountryCode.
   * Devuelve undefined si el segmento no corresponde a un país soportado.
   */
  resolveCountryCode(slug: string | null | undefined): CountryCode | undefined {
    if (!slug) return undefined;
    const code = slug.toUpperCase();
    return code in COUNTRIES ? (code as CountryCode) : undefined;
  }
}
