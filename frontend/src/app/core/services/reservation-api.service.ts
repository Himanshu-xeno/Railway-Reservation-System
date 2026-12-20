import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  BookTicketRequestDto,
  BookingResponseDto,
  CancelReservationResponseDto,
  FareEstimateRequestDto,
  FareEstimateResponseDto
} from '../models';

@Injectable({ providedIn: 'root' })
export class ReservationApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/reservations`;

  estimateFare(payload: FareEstimateRequestDto): Observable<FareEstimateResponseDto> {
    return this.http.post<FareEstimateResponseDto>(`${this.baseUrl}/fare-estimate`, payload);
  }

  bookTicket(
    payload: BookTicketRequestDto,
    idempotencyKey: string
  ): Observable<BookingResponseDto> {
    const headers = new HttpHeaders({
      'Idempotency-Key': idempotencyKey
    });
    return this.http.post<BookingResponseDto>(this.baseUrl, payload, { headers });
  }

  getHistory(): Observable<BookingResponseDto[]> {
    return this.http.get<BookingResponseDto[]>(`${this.baseUrl}/history`);
  }

  getById(id: number): Observable<BookingResponseDto> {
    return this.http.get<BookingResponseDto>(`${this.baseUrl}/${id}`);
  }

  getByPnr(pnr: string): Observable<BookingResponseDto> {
    return this.http.get<BookingResponseDto>(
      `${this.baseUrl}/pnr/${encodeURIComponent(pnr.trim())}`
    );
  }

  getAllReservations(): Observable<BookingResponseDto[]> {
    return this.http.get<BookingResponseDto[]>(this.baseUrl);
  }

  cancelReservation(id: number): Observable<CancelReservationResponseDto> {
    return this.http.post<CancelReservationResponseDto>(`${this.baseUrl}/${id}/cancel`, {});
  }
}
