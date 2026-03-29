import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { Header } from '../../layout/header/header';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatStepperModule } from '@angular/material/stepper';

import { DocumentService } from '../../services/document';
import { ApiService } from '../../services/api';
@Component({
  selector: 'app-upload-document',
  standalone: true,
  imports: [
    CommonModule,
    Header,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatStepperModule
  ],
  templateUrl: './upload-document.html',
  styleUrls: ['./upload-document.scss']
})
export class UploadDocumentComponent {

  file: File | null = null;
  fileName: string = '';

 constructor(
  private router: Router,
  private documentService: DocumentService,
  private api: ApiService
) {}

  

  onFileSelected(event: any) {

    const file = event.target.files[0];

    if (file) {
      this.file = file;
      this.fileName = file.name;

      this.documentService.setDocument(file);
    }
  }

  onDrop(event: DragEvent) {

    event.preventDefault();

    const file = event.dataTransfer?.files[0];

    if (file) {

      this.file = file;
      this.fileName = file.name;

      this.documentService.setDocument(file);

    }
  }

next() {

  if (!this.file) return;

  this.api.uploadDocument(this.file).subscribe(res => {

    console.log("PDF uploaded", res);

    this.router.navigate(['/participants']);

  });

}

}