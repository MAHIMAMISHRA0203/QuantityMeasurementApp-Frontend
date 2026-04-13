import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';

const BASE_APIS = [
  'http://localhost:8080/api/measurements',
  'http://localhost:8083/measurements'
];

interface ApiResponse<T> {
  data?: T;
  message?: string;
  status?: number;
  statusCode?: number;
  error?: string;
  success?: boolean;
}

interface ConvertResult {
  source?: string;
  result?: string;
}

interface ArithmeticResult {
  operand1?: string;
  operand2?: string;
  result?: string | number;
}

interface ComparisonResult {
  q1?: string;
  q2?: string;
  equal?: boolean;
}

export interface HistoryItem {
  id?: number;
  operation?: string;
  operand1?: string;
  operand2?: string;
  result?: string;
  status?: number;
  error?: string;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class MeasurementService {
  constructor(private http: HttpClient) {}

  convert(payload: {
    value: number;
    sourceUnit: string;
    targetUnit: string;
    measurementType: string;
  }): Observable<{ result: number; resultUnit: string; message: string; raw: any }> {
    const body = {
      ...payload,
      measurementType: payload.measurementType.toUpperCase()
    };

    return this.requestWithFallback<ApiResponse<ConvertResult>>((baseUrl) =>
      this.http.post<ApiResponse<ConvertResult>>(`${baseUrl}/convert`, body)
    ).pipe(
      map((resp) => {
        const raw = (resp.data || {}) as ConvertResult;
        const resultStr = raw.result || '0';
        const parts = resultStr.trim().split(' ');
        const parsedResult = parseFloat(parts[0]) || 0;
        const resultUnit = parts.slice(1).join(' ') || '';

        return {
          result: parsedResult,
          resultUnit,
          message: resp.message || 'Converted successfully',
          raw
        };
      })
    );
  }

  compare(payload: {
    value1: number;
    unit1: string;
    value2: number;
    unit2: string;
    measurementType: string;
  }): Observable<{ equal: boolean; message: string; raw: any }> {
    const body = { ...payload, measurementType: payload.measurementType.toUpperCase() };
    return this.requestWithFallback<ApiResponse<ComparisonResult>>((baseUrl) =>
      this.http.post<ApiResponse<ComparisonResult>>(`${baseUrl}/compare`, body)
    ).pipe(
      map((resp) => {
        const raw = (resp.data || {}) as ComparisonResult;
        return {
          equal: !!raw.equal,
          message: resp.message || 'Comparison completed',
          raw
        };
      })
    );
  }

  add(payload: {
    value1: number;
    unit1: string;
    value2: number;
    unit2: string;
    measurementType: string;
  }): Observable<{ result: number; resultUnit: string; message: string; raw: any }> {
    return this.arithmeticRequest('add', payload);
  }

  subtract(payload: {
    value1: number;
    unit1: string;
    value2: number;
    unit2: string;
    measurementType: string;
  }): Observable<{ result: number; resultUnit: string; message: string; raw: any }> {
    return this.arithmeticRequest('subtract', payload);
  }

  divide(payload: {
    value1: number;
    unit1: string;
    value2: number;
    unit2: string;
    measurementType: string;
  }): Observable<{ result: number; resultUnit: string; message: string; raw: any }> {
    return this.arithmeticRequest('divide', payload);
  }

  getHistory(): Observable<HistoryItem[]> {
    return this.requestWithFallback<ApiResponse<HistoryItem[]>>((baseUrl) =>
      this.http.get<ApiResponse<HistoryItem[]>>(`${baseUrl}/history`)
    ).pipe(map((resp) => resp.data || []));
  }

  clearHistory(): Observable<ApiResponse<any>> {
    return this.requestWithFallback<ApiResponse<any>>((baseUrl) =>
      this.http.delete<ApiResponse<any>>(`${baseUrl}/history`)
    );
  }

  getHistoryByType(type: string): Observable<HistoryItem[]> {
    const params = new HttpParams().set('type', type);
    return this.requestWithFallback<ApiResponse<HistoryItem[]>>((baseUrl) =>
      this.http.get<ApiResponse<HistoryItem[]>>(`${baseUrl}/history/by-type`, { params })
    ).pipe(map((resp) => resp.data || []));
  }

  private arithmeticRequest(
    operation: 'add' | 'subtract' | 'divide',
    payload: {
      value1: number;
      unit1: string;
      value2: number;
      unit2: string;
      measurementType: string;
    }
  ): Observable<{ result: number; resultUnit: string; message: string; raw: any }> {
    const body = { ...payload, measurementType: payload.measurementType.toUpperCase() };
    return this.requestWithFallback<ApiResponse<ArithmeticResult>>((baseUrl) =>
      this.http.post<ApiResponse<ArithmeticResult>>(`${baseUrl}/${operation}`, body)
    ).pipe(
      map((resp) => {
        const raw = (resp.data || {}) as ArithmeticResult;
        const resultStr = String(raw.result ?? '0').trim();
        const parts = resultStr.split(' ');
        const parsedResult = parseFloat(parts[0]) || 0;
        const resultUnit = parts.slice(1).join(' ') || '';
        return {
          result: parsedResult,
          resultUnit,
          message: resp.message || `${operation} completed`,
          raw
        };
      })
    );
  }

  private requestWithFallback<T>(
    factory: (baseUrl: string) => Observable<T>,
    index = 0
  ): Observable<T> {
    return factory(BASE_APIS[index]).pipe(
      catchError((error) => {
        const shouldTryNext = index < BASE_APIS.length - 1
          && (error?.status === 404 || error?.status === 0);
        if (shouldTryNext) {
          return this.requestWithFallback(factory, index + 1);
        }

        return throwError(() => error);
      })
    );
  }
}
