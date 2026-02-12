import { Component, OnInit, OnDestroy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service'; // Feltételezve, hogy van auth service
import { AgendaItem, User } from '../../models/meeting.model';
import { Subscription, interval } from 'rxjs';
import { startWith, switchMap } from 'rxjs/operators';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-voter-dashboard',
  templateUrl: './voter-dashboard.component.html',
  styleUrls: ['./voter-dashboard.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class VoterDashboardComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  agendaItems: AgendaItem[] = [];
  meetingTitle: string = '';
  meetingId: number = 1; // Példa ID, dinamikusan is jöhet Route-ból
  
  // Feliratkozás tárolása a leiratkozáshoz
  private pollingSub?: Subscription;
  
  // Helyi állapot a gombok letiltásához szavazás után
  votedResolutionIds: Set<number> = new Set();
  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.startPolling();
  }

  /**
   * Automatikus frissítés indítása (Polling).
   * Mivel a közgyűlésen az admin bármikor aktiválhat egy pontot, 
   * a kliensnek 3 másodpercenként le kell kérnie az állapotot.
   */
  startPolling(): void {
    this.pollingSub = interval(3000)
      .pipe(
        startWith(0),
        switchMap(() => this.apiService.getMeeting(this.meetingId))
      )
      .subscribe({
        next: (data) => {
          this.meetingTitle = data.title;
          this.agendaItems = data.agenda_items;
          this.checkAlreadyVoted();
        },
        error: (err) => {
          this.errorMessage = 'Hiba a közgyűlési adatok frissítésekor.';
          console.error(err);
        }
      });
  }

  /**
   * Ellenőrzi, hogy a felhasználó szavazott-e már az adott pontokra,
   * hogy a UI-on le tudjuk tiltani a gombokat.
   */
  private checkAlreadyVoted(): void {
    this.agendaItems.forEach(item => {
      item.resolutions.forEach(res => {
        // Ha a backend visszaküldi a szavazatokat, ellenőrizzük benne magunkat
        const hasVoted = res.votes?.some(v => v.user_id === this.currentUser?.id);
        if (hasVoted) {
          this.votedResolutionIds.add(res.id);
        }
      });
    });
  }

  /**
   * Szavazat leadása
   */
  onVote(resolutionId: number, choice: 'yes' | 'no' | 'abstain'): void {
    if (this.votedResolutionIds.has(resolutionId)) return;

    this.loading = true;
    this.apiService.sendVote(resolutionId, choice).subscribe({
      next: () => {
        this.votedResolutionIds.add(resolutionId);
        this.loading = false;
        alert('Szavazatát sikeresen rögzítettük!');
      },
      error: (err) => {
        this.loading = false;
        alert(err.error.message || 'Hiba történt a szavazás során.');
      }
    });
  }

  /**
   * Felszólalási szándék jelzése az admin felé
   */
  onSpeak(agendaItemId: number): void {
    this.apiService.requestToSpeak(agendaItemId).subscribe({
      next: () => {
        alert('Felszólalási szándékát jeleztük a levezető elnöknek.');
      },
      error: () => {
        alert('Hiba történt a kérés küldésekor.');
      }
    });
  }

  /**
   * Segédfüggvény a státuszok színes megjelenítéséhez
   */
  getStatusClass(status: string): string {
    switch (status) {
      case 'ACTIVE': return 'bg-success text-white';
      case 'CLOSED': return 'bg-secondary text-white';
      case 'PENDING': return 'bg-warning text-dark';
      default: return 'bg-light';
    }
  }

  /**
   * Segédfüggvény a gombok tiltásához
   */
  canVote(item: AgendaItem): boolean {
    const resId = item.resolutions[0]?.id;
    return item.status === 'ACTIVE' && !this.votedResolutionIds.has(resId) && !this.loading;
  }

  ngOnDestroy(): void {
    // Memóriaszivárgás megelőzése
    if (this.pollingSub) {
      this.pollingSub.unsubscribe();
    }
  }
}