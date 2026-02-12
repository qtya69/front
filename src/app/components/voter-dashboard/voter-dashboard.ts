import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VotingService } from '../../services/voting'; // A képed alapján itt van
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-voter-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './voter-dashboard.html',
  styleUrl: './voter-dashboard.css'
})
export class VoterDashboardComponent implements OnInit {
  state$: Observable<any>;

  constructor(private votingService: VotingService) {
    this.state$ = this.votingService.state$;
  }

  ngOnInit(): void {
    // Az 1-es ID-jú közgyűlést töltjük be alapértelmezettként
    this.votingService.loadMeeting(1);
  }

  vote(resolutionId: number, choice: 'yes' | 'no' | 'abstain') {
    this.votingService.castVote(resolutionId, choice).subscribe({
      next: () => {
        Swal.fire({
          title: 'Sikeres szavazás!',
          text: 'A szavazatodat rögzítettük az adatbázisban.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      },
      error: (err) => {
        console.log(err);
        const errorMsg = err.error?.message || 'Már szavaztál erre a határozatra vagy nincs jogosultságod.';
        Swal.fire('Hiba', errorMsg, 'error');
      }
    });
  }
}