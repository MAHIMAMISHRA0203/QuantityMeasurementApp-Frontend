// import { Injectable } from '@angular/core';
// import { HttpClient, HttpParams } from '@angular/common/http';
// import { Observable, map } from 'rxjs';

// const BASE_API = 'http://localhost:8081/measurements';

// interface ApiResponse<T> {
//   data?: T;
//   message?: string;
//   status?: number;
//   error?: string;
// }

// interface ConvertResult {
//   source: string;
//   result: string; // e.g. "0.8 kilogram"
// }

// interface HistoryItem {
//   id?: number;
//   operation?: string;
//   operand1?: string;
//   operand2?: string;
//   result?: string;
//   status?: number;
//   error?: string;
//   createdAt?: string;
// }

// @Injectable({ providedIn: 'root' })
// export class MeasurementService {
//   constructor(private http: HttpClient) {}

//   convert(payload: {
//     value: number;
//     sourceUnit: string;
//     targetUnit: string;
//     measurementType: string;
//   }): Observable<{ result: number; resultUnit: string; message: string; raw: any }> {

//     // ✅ Backend expects uppercase measurementType e.g. "LENGTH" not "length"
//     const body = {
//       ...payload,
//       measurementType: payload.measurementType.toUpperCase()
//     };

//     return this.http
//       .post<ApiResponse<ConvertResult>>(`${BASE_API}/convert`, body)
//       .pipe(
//         map((resp) => {
//           const raw = resp.data || {} as ConvertResult;

//           // ✅ Backend returns result as "0.8 kilogram" — split into number + unit
//           const resultStr = raw.result || '0';
//           const parts = resultStr.trim().split(' ');
//           const parsedResult = parseFloat(parts[0]) || 0;
//           const resultUnit = parts.slice(1).join(' ') || '';

//           return {
//             result: parsedResult,
//             resultUnit,
//             message: resp.message || 'Converted successfully',
//             raw
//           };
//         })
//       );
//   }

//   getHistory(): Observable<HistoryItem[]> {
//     return this.http
//       .get<ApiResponse<HistoryItem[]>>(`${BASE_API}/history`)
//       .pipe(map((resp) => resp.data || []));
//   }

//   clearHistory(): Observable<any> {
//     return this.http.delete<ApiResponse<any>>(`${BASE_API}/history`);
//   }

//   getHistoryByType(type: string): Observable<HistoryItem[]> {
//     const params = new HttpParams().set('type', type);
//     return this.http
//       .get<ApiResponse<HistoryItem[]>>(`${BASE_API}/history/by-type`, { params })
//       .pipe(map((resp) => resp.data || []));
//   }
// }