// ============================================
// endpoint.model.ts
// Modelos para Endpoints de la API
// ============================================

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

export type ParameterType = 'string' | 'number' | 'boolean' | 'object' | 'array' | 'date';

export type ParameterLocation = 'header' | 'path' | 'query' | 'body';

export interface Endpoint {
  id: string;
  name: string;
  /** Clave i18n del nombre a mostrar (ej. `sidebar.endpoints.register`); si falta, se usa `name`. */
  nameKey?: string;
  method: HttpMethod;
  path: string;
  baseUrl: string;
  description: string;
  /** Clave i18n de la descripción (prosa); si falta, se usa `description`. */
  descriptionKey?: string;
  /** Valores del país que se interpolan en la descripción traducida (ej. `{currency}`). */
  descriptionParams?: Record<string, string>;
  category: 'payin' | 'payout';
  headers: Header[];
  pathParameters?: Parameter[];
  queryParameters?: Parameter[];
  requestBody?: RequestBody;
  responses: ApiResponse[];
  examples: CodeExample[];
  tags?: string[];
}

export interface Header {
  name: string;
  value: string;
  required: boolean;
  description?: string;
  /** Clave i18n de la descripción; si falta, se usa `description`. */
  descriptionKey?: string;
}

export interface Parameter {
  name: string;
  type: ParameterType;
  required: boolean;
  description: string;
  example?: any;
  defaultValue?: any;
  enum?: string[];
  pattern?: string;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  location: ParameterLocation;
}

export interface RequestBodyField {
  name: string;
  type: string;
  example: string;
  description: string;
  /** Clave i18n de la descripción; si falta, se usa `description`. */
  descriptionKey?: string;
  required: boolean;
}

export interface RequestBody {
  contentType: string;
  description?: string;
  /** Clave i18n de la descripción; si falta, se usa `description`. */
  descriptionKey?: string;
  schema: any;
  example?: any;
  required: boolean;
  fields?: RequestBodyField[];
}

export interface ApiResponse {
  status: number;
  statusText: string;
  description: string;
  /** Clave i18n de la descripción; si falta, se usa `description`. */
  descriptionKey?: string;
  /** Clave i18n de la etiqueta de la pestaña; si falta, se usa `statusText`. */
  labelKey?: string;
  body: any;
  headers?: Header[];
  isError: boolean;
}

export interface CodeExample {
  language: CodeLanguage;
  code: string;
  title?: string;
}

export type CodeLanguage = 'curl' | 'javascript' | 'python' | 'php' | 'java' | 'go' | 'ruby' | 'bash' | 'html' | 'jsx' | 'typescript' | 'dart';

export interface EndpointGroup {
  name: string;
  /** Clave i18n del nombre; si existe, el template la traduce y `name` queda como fallback. */
  nameKey?: string;
  description: string;
  endpoints: Endpoint[];
  icon?: string;
}

// ============================================
// country.model.ts
// Configuración por País
// ============================================

export type CountryCode = 'ARG' | 'ECU' | 'DOM' | 'CHL' | 'GTM' | 'PER';

/**
 * Documento de identidad que la API espera en `userIdentificationNumber`.
 * Varía por país, por eso se documenta junto al resto de la configuración.
 */
export interface CountryIdentification {
  /** Nombre local del documento (CUIT/CUIL, Cédula, RUT, DPI, DNI...) */
  label: string;
  /** Valor de ejemplo, con el mismo formato que acepta la API */
  example: string;
  /** Aclaración de formato que se muestra en las tablas de parámetros */
  hint: string;
}

/** Terminología bancaria local para el enum `userTypeAccount` de la API. */
export interface CountryAccountTypes {
  /** Nombre local de `savings` */
  savings: string;
  /** Nombre local de `checking` */
  checking: string;
}

/**
 * Método de pago disponible en un país. Estructura editable:
 * se pueden agregar, quitar o renombrar métodos sin tocar el código.
 * Refleja la forma que devuelve la API en `data.methods` de la respuesta PayIn.
 */
export interface CountryPaymentMethod {
  /** Slug del método; forma la URL del checkout: /checkout/{id}/{slug} */
  id: string;
  /** Nombre comercial que devuelve la API en `name_method` */
  name_method: string;
  /** Logo del método (URL) o null */
  logo: string | null;
  /** Descripción corta que se muestra en la documentación */
  description: string;
}

export interface Country {
  code: CountryCode;
  name: string;
  fullName: string;
  currency: string;
  currencySymbol: string;
  flag: string;
  /** Código ISO 3166-1 alpha-2 en minúscula (ej. `ar`) para el asset `assets/images/flags/<flagCode>.svg` */
  flagCode: string;
  /** URL base de la API de producción */
  baseUrl: string;
  /** Dashboard de cliente donde se obtiene la API Key */
  dashboardUrl: string;
  /**
   * Base de las URLs de checkout que devuelve la API en `checkoutUrl` y `methods[].url`.
   * Si no está definido, la documentación usa `dashboardUrl`.
   */
  checkoutUrl?: string;
  locale: string;
  timezone: string;
  /**
   * `false` mientras el ambiente del país no esté publicado.
   * La documentación se muestra igual, marcada como próximamente.
   */
  available: boolean;
  identification: CountryIdentification;
  accountTypes: CountryAccountTypes;
  /** Banco de ejemplo usado en los payloads de PayOut */
  exampleBank: string;
  /** Teléfono de ejemplo, sin prefijo de país */
  examplePhone: string;
  /** Métodos de pago disponibles en el país (editable) */
  methods: CountryPaymentMethod[];
}

/**
 * Ambiente compartido de Sandbox / Staging: es único para todos los países.
 */
export const SANDBOX = {
  name: 'Sandbox',
  dashboardUrl: 'https://stagin.javacash.finance',
  baseUrl: 'https://api-dev.javacash.finance'
};

export const COUNTRIES: Record<CountryCode, Country> = {
  ARG: {
    code: 'ARG',
    name: 'Argentina',
    fullName: 'República Argentina',
    currency: 'ARS',
    currencySymbol: '$',
    flag: '🇦🇷',
    flagCode: 'ar',
    baseUrl: 'https://api-ar.javacash.finance',
    dashboardUrl: 'https://argentina.javacash.finance',
    checkoutUrl: 'https://javacash.finance',
    locale: 'es-AR',
    timezone: 'America/Argentina/Buenos_Aires',
    available: true,
    identification: {
      label: 'CUIT/CUIL',
      example: '20123456789',
      hint: 'CUIT/CUIL del comprador, 11 dígitos sin guiones'
    },
    accountTypes: {
      savings: 'country.accountTypes.savings',
      checking: 'country.accountTypes.checking'
    },
    exampleBank: 'Banco Galicia',
    examplePhone: '1123456789',
    methods: [
      {
        id: 'transfer',
        name_method: 'country.methods.transfer.name',
        logo: 'https://bucket-production-af14.up.railway.app/payment-method-logos/1789063566030-logo_banco_verde.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=v60rgOv73SAnOBRyDg2sChtVNjqBExqE%2F20260910%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20260910T180606Z&X-Amz-Expires=604800&X-Amz-SignedHeaders=host&X-Amz-Signature=12e68bf43a4f64d8ef599369a2a12edc93c4c32c330a756b2fc0e91a0ec95358',
        description: 'country.methods.transfer.description'
      },
      {
        id: 'qr',
        name_method: 'country.methods.qr.name',
        logo: 'https://bucket-production-af14.up.railway.app/payment-method-logos/1789063585063-logo_qr_verde.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=v60rgOv73SAnOBRyDg2sChtVNjqBExqE%2F20260910%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20260910T180625Z&X-Amz-Expires=604800&X-Amz-SignedHeaders=host&X-Amz-Signature=ceeb897b1bf472ecc4da7acfd5fffb4aeaef9f3462bbff0e7450b6360baf0cbf',
        description: 'country.methods.qr.description'
      },
      {
        id: 'rapipago',
        name_method: 'country.methods.rapipago.name',
        logo: 'https://bucket-production-af14.up.railway.app/payment-method-logos/1789063627933-rapipago%20%281%29.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=v60rgOv73SAnOBRyDg2sChtVNjqBExqE%2F20260910%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20260910T180708Z&X-Amz-Expires=604800&X-Amz-SignedHeaders=host&X-Amz-Signature=ef6f9d8b8b847e35f3da21e1436d17e5b06b7501060772772df64ee333d92d86',
        description: 'country.methods.rapipago.description'
      },
      {
        id: 'mercadopago',
        name_method: 'country.methods.mercadopago.name',
        logo: 'https://bucket-production-af14.up.railway.app/payment-method-logos/1789063694367-mercadopago.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=v60rgOv73SAnOBRyDg2sChtVNjqBExqE%2F20260910%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20260910T180815Z&X-Amz-Expires=604800&X-Amz-SignedHeaders=host&X-Amz-Signature=80b454eae43736d52bf74f8afc0dcee16f529751a25c3dddbe8dd093a694ba62',
        description: 'country.methods.mercadopago.description'
      }
    ]
  },
  ECU: {
    code: 'ECU',
    name: 'Ecuador',
    fullName: 'República del Ecuador',
    currency: 'USD',
    currencySymbol: '$',
    flag: '🇪🇨',
    flagCode: 'ec',
    baseUrl: 'https://api-ec.javacash.finance',
    dashboardUrl: 'https://ecuador.javacash.finance',
    locale: 'es-EC',
    timezone: 'America/Guayaquil',
    available: true,
    identification: {
      label: 'Cédula / RUC',
      example: '1712345678',
      hint: 'Cédula de 10 dígitos o RUC de 13 dígitos, sin guiones'
    },
    accountTypes: {
      savings: 'country.accountTypes.savings',
      checking: 'country.accountTypes.checking'
    },
    exampleBank: 'Banco Pichincha',
    examplePhone: '987654321',
    methods: [
      {
        id: 'transfer',
        name_method: 'country.methods.transferencia.name',
        logo: null,
        description: 'country.methods.transferencia.description'
      },
      {
        id: 'efectivo',
        name_method: 'country.methods.efectivo.name',
        logo: null,
        description: 'country.methods.efectivo.description'
      }
    ]
  },
  DOM: {
    code: 'DOM',
    name: 'República Dominicana',
    fullName: 'República Dominicana',
    currency: 'DOP',
    currencySymbol: 'RD$',
    flag: '🇩🇴',
    flagCode: 'do',
    baseUrl: 'https://api-do.javacash.finance',
    dashboardUrl: 'https://republicadominicana.javacash.finance',
    checkoutUrl: 'https://javacash.finance',
    locale: 'es-DO',
    timezone: 'America/Santo_Domingo',
    available: true,
    identification: {
      label: 'Cédula / RNC',
      example: '00123456789',
      hint: 'Cédula de identidad y electoral o RNC, sin guiones'
    },
    accountTypes: {
      savings: 'country.accountTypes.savings',
      checking: 'country.accountTypes.checking'
    },
    exampleBank: 'Banco Popular Dominicano',
    examplePhone: '8095551234',
    methods: [
      {
        id: 'transfer',
        name_method: 'country.methods.transferencia.name',
        logo: null,
        description: 'country.methods.transferencia.description'
      },
      {
        id: 'efectivo',
        name_method: 'country.methods.efectivo.name',
        logo: null,
        description: 'country.methods.efectivo.description'
      }
    ]
  },
  CHL: {
    code: 'CHL',
    name: 'Chile',
    fullName: 'República de Chile',
    currency: 'CLP',
    currencySymbol: '$',
    flag: '🇨🇱',
    flagCode: 'cl',
    baseUrl: 'https://api-cl.javacash.finance',
    dashboardUrl: 'https://chile.javacash.finance',
    locale: 'es-CL',
    timezone: 'America/Santiago',
    available: false,
    identification: {
      label: 'RUT',
      example: '121234567',
      hint: 'RUT del comprador sin puntos ni guion, incluyendo el dígito verificador'
    },
    accountTypes: {
      savings: 'country.accountTypes.savings',
      checking: 'country.accountTypes.checking'
    },
    exampleBank: 'Banco de Chile',
    examplePhone: '912345678',
    methods: [
      {
        id: 'transferencia',
        name_method: 'country.methods.transferencia.name',
        logo: null,
        description: 'country.methods.transferencia.description'
      },
      {
        id: 'tarjeta',
        name_method: 'country.methods.tarjeta.name',
        logo: null,
        description: 'country.methods.tarjeta.description'
      }
    ]
  },
  GTM: {
    code: 'GTM',
    name: 'Guatemala',
    fullName: 'República de Guatemala',
    currency: 'GTQ',
    currencySymbol: 'Q',
    flag: '🇬🇹',
    flagCode: 'gt',
    baseUrl: 'https://api-gt.javacash.finance',
    dashboardUrl: 'https://guatemala.javacash.finance',
    locale: 'es-GT',
    timezone: 'America/Guatemala',
    available: true,
    identification: {
      label: 'DPI / NIT',
      example: '1234567890101',
      hint: 'DPI (CUI) de 13 dígitos o NIT, sin guiones'
    },
    accountTypes: {
      savings: 'country.accountTypes.savings',
      checking: 'country.accountTypes.checking'
    },
    exampleBank: 'Banco Industrial',
    examplePhone: '51234567',
    methods: [
      {
        id: 'transferencia',
        name_method: 'country.methods.transferencia.name',
        logo: null,
        description: 'country.methods.transferencia.description'
      },
      {
        id: 'efectivo',
        name_method: 'country.methods.efectivo.name',
        logo: null,
        description: 'country.methods.efectivo.description'
      }
    ]
  },
  PER: {
    code: 'PER',
    name: 'Perú',
    fullName: 'República del Perú',
    currency: 'PEN',
    currencySymbol: 'S/',
    flag: '🇵🇪',
    flagCode: 'pe',
    baseUrl: 'https://api-pe.javacash.finance',
    dashboardUrl: 'https://peru.javacash.finance',
    locale: 'es-PE',
    timezone: 'America/Lima',
    available: false,
    identification: {
      label: 'DNI / RUC',
      example: '12345678',
      hint: 'DNI de 8 dígitos o RUC de 11 dígitos, sin guiones'
    },
    accountTypes: {
      savings: 'country.accountTypes.savings',
      checking: 'country.accountTypes.checking'
    },
    exampleBank: 'Banco de Crédito del Perú (BCP)',
    examplePhone: '912345678',
    methods: [
      {
        id: 'transferencia',
        name_method: 'country.methods.transferencia.name',
        logo: null,
        description: 'country.methods.transferencia.description'
      },
      {
        id: 'billetera',
        name_method: 'country.methods.billetera.name',
        logo: null,
        description: 'country.methods.billetera.description'
      }
    ]
  }
};

/** Países listados en el orden en que se muestran en la documentación. */
export const COUNTRY_LIST: Country[] = [
  COUNTRIES.ARG,
  COUNTRIES.ECU,
  COUNTRIES.DOM,
  COUNTRIES.CHL,
  COUNTRIES.GTM,
  COUNTRIES.PER
];

// ============================================
// postman.model.ts
// Estructura de Postman Collection
// ============================================

export interface PostmanCollection {
  info: PostmanInfo;
  item: PostmanItem[];
  auth?: PostmanAuth;
  variable?: PostmanVariable[];
}

export interface PostmanInfo {
  _postman_id: string;
  name: string;
  description?: string;
  schema: string;
}

export interface PostmanItem {
  name: string;
  description?: string;
  item?: PostmanItem[];
  request?: PostmanRequest;
  response?: PostmanResponse[];
  event?: PostmanEvent[];
}

export interface PostmanRequest {
  method: string;
  header: PostmanHeader[];
  body?: PostmanBody;
  url: PostmanUrl | string;
  description?: string;
  auth?: PostmanAuth;
}

export interface PostmanHeader {
  key: string;
  value: string;
  type?: string;
  disabled?: boolean;
  description?: string;
}

export interface PostmanBody {
  mode: 'raw' | 'urlencoded' | 'formdata' | 'file' | 'graphql';
  raw?: string;
  options?: any;
  urlencoded?: Array<{ key: string; value: string; type?: string }>;
  formdata?: Array<{ key: string; value?: string; type?: string; src?: string; disabled?: boolean; description?: string }>;
}

export interface PostmanUrl {
  raw: string;
  protocol?: string;
  host?: string[];
  path?: string[];
  query?: Array<{ key: string; value: string }>;
  variable?: PostmanVariable[];
}

export interface PostmanResponse {
  name: string;
  originalRequest: PostmanRequest;
  status: string;
  code: number;
  _postman_previewlanguage: string;
  header: PostmanHeader[];
  cookie?: any[];
  body: string;
  /** Extensión propia (no Postman): clave bajo `endpoint.responsesDesc` que describe el caso. */
  descriptionKey?: string;
  /** Extensión propia (no Postman): clave bajo `endpoint.responseLabels` para la pestaña. */
  labelKey?: string;
}

export interface PostmanAuth {
  type: string;
  apikey?: Array<{ key: string; value: string; type: string }>;
  bearer?: Array<{ key: string; value: string; type: string }>;
}

export interface PostmanVariable {
  key: string;
  value: string;
  type?: string;
}

export interface PostmanEvent {
  listen: string;
  script: {
    type: string;
    exec: string[];
  };
}

// ============================================
// search.model.ts
// Modelos para Búsqueda
// ============================================

export interface SearchResult {
  id: string;
  type: 'endpoint' | 'documentation' | 'example';
  title: string;
  description: string;
  path: string;
  category?: string;
  method?: HttpMethod;
  relevance: number;
  highlights?: SearchHighlight[];
}

export interface SearchHighlight {
  field: string;
  snippet: string;
  matchedText: string;
}

export interface SearchOptions {
  query: string;
  country?: CountryCode;
  category?: string;
  method?: HttpMethod;
  limit?: number;
}

// ============================================
// ui.model.ts
// Modelos de UI
// ============================================

export interface Tab {
  id: string;
  label: string;
  icon?: string;
  badge?: string | number;
  disabled?: boolean;
}

export interface Breadcrumb {
  label: string;
  path?: string;
  icon?: string;
}

export interface MenuItem {
  id: string;
  label: string;
  icon?: string;
  path?: string;
  children?: MenuItem[];
  badge?: string | number;
  expanded?: boolean;
  disabled?: boolean;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  dismissible?: boolean;
}

export interface Modal {
  id: string;
  title: string;
  content: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  actions?: ModalAction[];
}

export interface ModalAction {
  label: string;
  variant: 'primary' | 'secondary' | 'danger';
  onClick: () => void;
}

// ============================================
// language.model.ts
// Idiomas soportados por la documentación
// ============================================

export type Language = 'es' | 'en' | 'zh';

/** Idioma usado cuando no se puede detectar otro. */
export const DEFAULT_LANGUAGE: Language = 'es';

export const SUPPORTED_LANGUAGES: Language[] = ['es', 'en', 'zh'];

export interface LanguageOption {
  code: Language;
  /** Nombre nativo del idioma (se muestra igual sin importar el idioma activo). */
  name: string;
  flag: string;
  /** Código ISO 3166-1 alpha-2 en minúscula del país asociado al idioma */
  flagCode: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'es', name: 'Español', flag: '🇦🇷', flagCode: 'ar' },
  { code: 'en', name: 'English', flag: '🇺🇸', flagCode: 'us' },
  { code: 'zh', name: '中文', flag: '🇨🇳', flagCode: 'cn' }
];

export type Theme = 'light' | 'dark' | 'auto';

export interface ThemeConfig {
  mode: Theme;
  accentColor?: string;
  fontSize?: 'sm' | 'md' | 'lg';
}

// ============================================
// error.model.ts
// Modelos de Error
// ============================================

export interface ApiError {
  code: number;
  message: string;
  details?: string;
  timestamp?: string;
  path?: string;
}

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

export const HTTP_STATUS_CODES: Record<number, string> = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  422: 'Unprocessable Entity',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable'
};

export const ERROR_CATEGORIES: Record<number, 'client' | 'server'> = {
  400: 'client',
  401: 'client',
  403: 'client',
  404: 'client',
  422: 'client',
  429: 'client',
  500: 'server',
  502: 'server',
  503: 'server'
};
