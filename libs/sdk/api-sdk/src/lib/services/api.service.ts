import { Injectable, InjectionToken, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ResponseAPI } from '../models/api-response.model';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => 'https://aliensverses.runasp.net/api/v1',
});

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  get<T>(path: string): Observable<ResponseAPI<T>> {
    return this.http.get<ResponseAPI<T>>(`${this.baseUrl}/${path}`, {
      withCredentials: true,
    });
  }

  post<T>(path: string, body: any): Observable<ResponseAPI<T>> {
    return this.http.post<ResponseAPI<T>>(`${this.baseUrl}/${path}`, body, {
      withCredentials: true,
    });
  }

  put<T>(path: string, body: any): Observable<ResponseAPI<T>> {
    return this.http.put<ResponseAPI<T>>(`${this.baseUrl}/${path}`, body, {
      withCredentials: true,
    });
  }

  delete<T>(path: string): Observable<ResponseAPI<T>> {
    return this.http.delete<ResponseAPI<T>>(`${this.baseUrl}/${path}`, {
      withCredentials: true,
    });
  }

  patch<T>(path: string, body: any): Observable<ResponseAPI<T>> {
    return this.http.patch<ResponseAPI<T>>(`${this.baseUrl}/${path}`, body, {
      withCredentials: true,
    });
  }

  postForm<T>(path: string, formData: FormData): Observable<ResponseAPI<T>> {
    return this.http.post<ResponseAPI<T>>(`${this.baseUrl}/${path}`, formData, {
      withCredentials: true,
    });
  }
}
