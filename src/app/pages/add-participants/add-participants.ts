import { Component } from '@angular/core';
import { FormBuilder, FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatStepperModule } from '@angular/material/stepper';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { Header } from '../../layout/header/header';
import { DocumentService } from '../../services/document';   
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-add-participants',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatStepperModule,
    MatSlideToggleModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    Header,
    CommonModule
  ],
  templateUrl: './add-participants.html',
  styleUrls: ['./add-participants.scss']
})
export class AddParticipantsComponent {

  form: FormGroup;

 constructor(
  private fb: FormBuilder,
  private router: Router,
  private documentService: DocumentService,
  private api: ApiService
) {

    this.form = this.fb.group({
      participants: this.fb.array([
        this.createParticipant()
      ])
    });

  }

  get participants(): FormArray {
    return this.form.get('participants') as FormArray;
  }

  createParticipant(): FormGroup {
  return this.fb.group({
    name: [''],
    email: [''],
    action: ['e-Signature'],
    reminder: ['Set Reminders']
  });
}

  addParticipant() {
    this.participants.push(this.createParticipant());
  }

  removeParticipant(index: number) {
    this.participants.removeAt(index);
  }

next() {

  const participantsData = this.form.value.participants;

  this.documentService.setParticipants(participantsData);

  // ❌ REMOVE THIS PART
  /*
  participantsData.forEach((p:any)=>{
    this.api.addParticipant(p).subscribe(res=>{
      console.log("Participant saved",res);
    });
  });
  */

  this.router.navigate(['/manage-signature']);

}
}

