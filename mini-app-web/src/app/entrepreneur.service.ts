import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Entrepreneur, EntrepreneurRequest, EvolutionGroupe } from './entrepreneur.model';

@Injectable({
  providedIn: 'root'
})
export class EntrepreneurService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/entrepreneurs';

  getAll(): Observable<Entrepreneur[]> {
    return this.http.get<Entrepreneur[]>(this.url);
  }

  create(entrepreneur: EntrepreneurRequest): Observable<Entrepreneur> {
    return this.http.post<Entrepreneur>(this.url, entrepreneur);
  }

  update(id: number, entrepreneur: EntrepreneurRequest): Observable<Entrepreneur> {
    return this.http.put<Entrepreneur>(`${this.url}/${id}`, entrepreneur);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  getEvolutionGroupe(): Observable<EvolutionGroupe> {
    return this.http.get<EvolutionGroupe>(`${this.url}/evolution`);
  }
}
