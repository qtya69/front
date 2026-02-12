import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../services/api.service';
import { AgendaItem, User } from '../../../models/meeting.model';
import { Subscription, interval } from 'rxjs';
import { startWith, switchMap } from 'rxjs/operators';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  today: Date = new Date();

  agendaItems: AgendaItem[] = [];
  meetingId: number = 1;
  presentUsers: User[] = [];
  totalOwnershipInHouse: number = 10000; // Összes th. a házban
  presentRatioSum: number = 0;
  
  private pollingSub?: Subscription;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.startPolling();
  }

  startPolling(): void {
    this.pollingSub = interval(3000)
      .pipe(
        startWith(0),
        switchMap(() => this.apiService.getMeeting(this.meetingId))
      )
      .subscribe({
        next: (data) => {
          this.agendaItems = data.agenda_items;
          this.presentUsers = data.present_users; // Backendnek küldenie kell a jelenlévőket
          this.calculateAttendance();
        },
        error: (err) => console.error('Admin frissítési hiba:', err)
      });
  }

  calculateAttendance(): void {
    this.presentRatioSum = this.presentUsers.reduce((sum, u) => sum + u.ownership_ratio, 0);
  }

  // Szavazás indítása/lezárása
  updateStatus(itemId: number, newStatus: 'ACTIVE' | 'CLOSED'): void {
    this.apiService.updateAgendaStatus(itemId, newStatus).subscribe(() => {
      // A polling majd frissíti a UI-t, de azonnal is módosíthatjuk a helyi állapotot
      const item = this.agendaItems.find(i => i.id === itemId);
      if (item) item.status = newStatus;
    });
  }

  // Kiszámolja, hányan szavaztak már az aktív pontra
  getVoteProgress(item: AgendaItem): string {
    const votedCount = item.resolutions[0]?.votes?.length || 0;
    return `${votedCount} / ${this.presentUsers.length}`;
  }

  // Jegyzőkönyv nyomtatása
  printReport(): void {
    window.print();
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'ACTIVE': return 'bg-success';
      case 'CLOSED': return 'bg-secondary';
      default: return 'bg-warning text-dark';
    }
  }

  ngOnDestroy(): void {
    this.pollingSub?.unsubscribe();
  }
}