import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CreateTrainRequestDto,
  SeatAvailabilityResponseDto,
  TrainResponseDto,
  UpdateTrainRequestDto
} from '../models';

@Injectable({ providedIn: 'root' })
export class TrainApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/trains`;

  getAllTrains(): Observable<TrainResponseDto[]> {
    return this.http.get<TrainResponseDto[]>(this.baseUrl);
  }

  searchTrains(
    source: string,
    destination: string,
    journeyDate: string
  ): Observable<TrainResponseDto[]> {
    const params = new HttpParams()
      .set('source', source.trim())
      .set('destination', destination.trim())
      .set('journeyDate', journeyDate);

    return this.http.get<TrainResponseDto[]>(`${this.baseUrl}/search`, { params });
  }

  getTrainById(id: number): Observable<TrainResponseDto> {
    return this.http.get<TrainResponseDto>(`${this.baseUrl}/${id}`);
  }

  checkAvailability(id: number): Observable<SeatAvailabilityResponseDto> {
    return this.http.get<SeatAvailabilityResponseDto>(`${this.baseUrl}/${id}/availability`);
  }

  createTrain(payload: CreateTrainRequestDto): Observable<TrainResponseDto> {
    return this.http.post<TrainResponseDto>(this.baseUrl, payload);
  }

  updateTrain(id: number, payload: UpdateTrainRequestDto): Observable<TrainResponseDto> {
    return this.http.put<TrainResponseDto>(`${this.baseUrl}/${id}`, payload);
  }

  deactivateTrain(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
