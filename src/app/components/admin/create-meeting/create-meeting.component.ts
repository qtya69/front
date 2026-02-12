import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-create-meeting',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-meeting.component.html'
})
export class CreateMeetingComponent {
  meetingForm: FormGroup;

  constructor(private fb: FormBuilder, private apiService: ApiService, public router: Router) {
    this.meetingForm = this.fb.group({
      title: ['', Validators.required],
      meeting_date: ['', Validators.required],
      location: ['', Validators.required],
      agenda_items: this.fb.array([this.createAgendaItem()]) // Alapból egy pont
    });
  }

  get agendaItems() {
    return this.meetingForm.get('agenda_items') as FormArray;
  }

  createAgendaItem(): FormGroup {
    return this.fb.group({
      title: ['', Validators.required],
      description: [''],
      resolution_text: ['', Validators.required]
    });
  }

  addAgendaItem() {
    this.agendaItems.push(this.createAgendaItem());
  }

  removeAgendaItem(index: number) {
    if (this.agendaItems.length > 1) {
      this.agendaItems.removeAt(index);
    }
  }

  onSubmit() {
    if (this.meetingForm.valid) {
      this.apiService.createMeeting(this.meetingForm.value).subscribe({
        next: () => {
          alert('Közgyűlés létrehozva!');
          this.router.navigate(['/admin']);
        },
        error: (err) => alert('Hiba történt a mentés során!')
      });
    }
  }
}