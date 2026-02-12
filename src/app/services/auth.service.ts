import { inject, Injectable, Injector } from '@angular/core';
import { User } from '../models/meeting.model';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
   private http = inject(HttpClient);
  private injector = inject(Injector); // Az Injector-t injektáljuk a mezőben
  private userKey = 'current_voter_user';
  private baseUrl = 'http://localhost:8000/api';

  constructor() {}

  // Felhasználó mentése (bejelentkezéskor hívandó)
  setUser(user: User): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  // Aktuális felhasználó lekérése a tárolóból
  getCurrentUser(): User | null {
    const userJson = localStorage.getItem(this.userKey);
    return userJson ? JSON.parse(userJson) : null;
  }

  login(credentials: any) {
   
    return this.http.post<any>(`${this.baseUrl}/login`, credentials).pipe(
      tap(response => {
        if (response.token){
          localStorage.setItem('access_token', response.token);
          this.setUser(response.user);
          this.router.navigate(['/voter-dashboard']); // Példa használat
        }
        
      })
    );
  }

  private get router(): Router {
    return this.injector.get(Router);
  }

  // Kijelentkezés
  logout(): void {
    localStorage.removeItem(this.userKey);
    localStorage.removeItem('access_token');
    this.router.navigate(['/login']);
  }

  // Ellenőrzés, hogy be van-e jelentkezve
  isLoggedIn(): boolean {
    return localStorage.getItem(this.userKey) !== null;
  }
}