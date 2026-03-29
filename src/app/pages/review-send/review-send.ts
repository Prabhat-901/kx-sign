import { Component, OnInit } from '@angular/core';
import { CommonModule,NgFor, NgIf } from '@angular/common';

import { MatStepperModule } from '@angular/material/stepper';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

import { Header } from '../../layout/header/header';
import { DocumentService } from '../../services/document';

@Component({
  selector: 'app-review-send',
  standalone: true,
  imports: [
    CommonModule,
    NgFor,
    NgIf,
    MatStepperModule,
    MatCardModule,
    MatButtonModule,
    NgxExtendedPdfViewerModule,
    Header
  ],
  templateUrl: './review-send.html',
  styleUrls: ['./review-send.scss']
})
export class ReviewSendComponent implements OnInit {

  pdfUrl: string | null = null;
  participants: any[] = [];
  fields: any[] = [];
  pagePositions: { [page: number]: { top: number, left: number } } = {};

  constructor(private documentService: DocumentService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.pdfUrl = this.documentService.pdfUrl;
    this.participants = this.documentService.participants;
    this.fields = this.documentService.fields;
  }

  onPageRendered(event: any) {
    const pageDiv = event.source.div;
    const rect = pageDiv.getBoundingClientRect();
    const containerRect = pageDiv.parentElement.getBoundingClientRect();
    this.pagePositions[event.pageNumber] = {
      top: rect.top - containerRect.top,
      left: rect.left - containerRect.left
    };
  }

  send() {
    alert("Document sent for signature!");
  }

}