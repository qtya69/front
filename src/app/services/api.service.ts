import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getMeeting(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/meetings/${id}`);
  }

  sendVote(resolutionId: number, vote: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/votes`, {
      resolution_id: resolutionId,
      vote: vote
    });
  }

  // Admin funkció: Napirendi pont aktiválása
  updateAgendaStatus(id: number, status: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/agenda-items/${id}`, { status });
  }
  requestToSpeak(agendaItemId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/agenda-items/${agendaItemId}/speak`, {});
  }
  createMeeting(meetingData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/meetings`, meetingData);
  }
}