import { Component, OnInit, Renderer2, OnDestroy, AfterViewInit, NgZone, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatStepperModule } from '@angular/material/stepper';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { NgxExtendedPdfViewerModule, PageRenderedEvent } from 'ngx-extended-pdf-viewer';

import { Header } from '../../layout/header/header';
import { DocumentService, SignatureField } from '../../services/document';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-manage-signature',
  standalone: true,
  imports: [CommonModule, MatStepperModule, DragDropModule, MatButtonModule, MatDialogModule, NgxExtendedPdfViewerModule, Header, RouterModule],
  templateUrl: './manage-signature.html',
  styleUrls: ['./manage-signature.scss']
})
export class ManageSignatureComponent implements OnInit {
  pdfUrl?: string;
  participants: any[] = [];
  fields: SignatureField[] = [];

  constructor(
    private router: Router,
    private documentService: DocumentService,
    private api: ApiService,
    private dialog: MatDialog,
    private renderer: Renderer2,
    private cdr: ChangeDetectorRef,
    
  ) {}

  ngOnInit(): void {
    this.pdfUrl = this.documentService.pdfUrl || localStorage.getItem("pdfUrl") || "";
    this.participants = this.documentService.participants;
    this.fields = this.documentService.fields;
  }

  // --- DRAG & DROP FROM SIDEBAR ---
  dragStart(event: DragEvent, participant: any) {
    event.dataTransfer?.setData('participantData', JSON.stringify(participant));
  }

  allowDrop(event: DragEvent) { event.preventDefault(); }

  drop(event: DragEvent) {
  event.preventDefault();
  const target = event.target as HTMLElement;
  // This finds the white PDF page div
  const pageElement = target.closest('.page') as HTMLElement;

  if (!pageElement) {
    alert("Please drop the signature box directly onto a PDF page!");
    return;
  }

  const pageNum = parseInt(pageElement.getAttribute('data-page-number') || '1');
  const rect = pageElement.getBoundingClientRect();
  
// If clientX is still giving you trouble, use this:
const xPercent = (event.clientX - rect.left) / rect.width;
  const yPercent = (event.clientY - rect.top) / rect.height;
  const rawData = event.dataTransfer?.getData('participantData');
  if (!rawData) return;
  const participant = JSON.parse(rawData);

  const newField: SignatureField = {
    id: Date.now(),
    xPercent,
    yPercent,
    page: pageNum,
    participant: participant.name,
    participantEmail: participant.email,
    signature: ''
  };

  this.fields.push(newField);

  // --- THE FIX IS HERE ---
  // We call renderBoxOnPage immediately so the 'mousedown' 
  // listeners are attached to the new box right away.
  this.renderBoxOnPage(pageElement, newField);
}


  removeField(id: number) {
  // 1. Remove from the local component array
  this.fields = this.fields.filter(f => f.id !== id);
  
  // 2. Remove from the shared DocumentService (if you are using it to track fields)
  if (this.documentService.removeField) {
    this.documentService.removeField(id);
  }

  // 3. Force a UI refresh to ensure the count/data is updated
  this.cdr.detectChanges();
  
  console.log(`Field ${id} removed. Remaining fields:`, this.fields.length);
}


  // --- RENDERING ENGINE ---
 onPageRendered(event: PageRenderedEvent) {
  const pageDiv = event.source.div as HTMLElement;
  const pageNum = event.pageNumber;

  // FORCE the page to have no external transformation that could mess up coordinates
  this.renderer.setStyle(pageDiv, 'transform-origin', 'top left');
  this.renderer.setStyle(pageDiv, 'position', 'relative');

  const pageFields = this.fields.filter(f => f.page === pageNum);
  pageFields.forEach(field => this.renderBoxOnPage(pageDiv, field));
}

  private renderBoxOnPage(pageDiv: HTMLElement, field: SignatureField) {
  // 1. Remove existing copy to prevent duplicates
  const existing = pageDiv.querySelector(`[data-id="${field.id}"]`);
  if (existing) existing.remove();

  // 2. Create the box container
  const box = this.renderer.createElement('div');
  this.renderer.setAttribute(box, 'data-id', field.id!.toString());
  this.renderer.addClass(box, 'signature-box-internal');

  // 3. Set styles (Matches your blue/white theme)
  Object.assign(box.style, {
    position: 'absolute',
    left: `${field.xPercent * 100}%`,
    top: `${field.yPercent * 100}%`,
    width: '160px',
    height: '85px',
    transform: 'translate(-50%, -50%)',
    backgroundColor: 'white',
    border: '2px solid #3f51b5',
    borderRadius: '4px',
    zIndex: '1000',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
    cursor: 'move',
    pointerEvents: 'auto'
  });

  // 4. Inject HTML with a Delete Button
  box.innerHTML = `
    <div class="box-header" style="background:#3f51b5; color:white; padding:4px 8px; font-size:10px; font-weight:bold; display:flex; justify-content:space-between; align-items:center;">
      <span>${field.participant}</span>
      <span class="delete-sig" style="cursor:pointer; font-size:14px; padding:0 4px; line-height:1;">×</span>
    </div>
    <div style="flex:1; display:flex; align-items:center; justify-content:center; pointer-events:none;">
      <span style="font-size:12px; color:#3f51b5; font-weight:800; letter-spacing:1px;">SIGNATURE</span>
    </div>
    <div style="padding:3px; font-size:9px; text-align:center; background:#f0f3ff; color:#3f51b5; border-top:1px solid #eee; pointer-events:none;">
      Drag to Move
    </div>
  `;

  // --- LOGIC: DELETE BOX ---
  const deleteBtn = box.querySelector('.delete-sig');
  this.renderer.listen(deleteBtn, 'click', (e: Event) => {
    e.stopPropagation(); // Prevent drag from triggering
    this.removeField(field.id!); // Calls your existing removeField method
    box.remove(); // Removes it from the UI immediately
  });

  // --- LOGIC: MOVE BOX (Drag) ---
  this.renderer.listen(box, 'mousedown', (e: MouseEvent) => {
    if ((e.target as HTMLElement).classList.contains('delete-sig')) return;

    e.preventDefault();
    e.stopPropagation(); // VERY IMPORTANT: Stops PDF from scrolling

    const onMouseMove = (moveEvent: MouseEvent) => {
      const rect = pageDiv.getBoundingClientRect();
      
      let newX = (moveEvent.clientX - rect.left) / rect.width;
      let newY = (moveEvent.clientY - rect.top) / rect.height;

      // Constrain
      newX = Math.max(0, Math.min(1, newX));
      newY = Math.max(0, Math.min(1, newY));

      box.style.left = `${newX * 100}%`;
      box.style.top = `${newY * 100}%`;

      field.xPercent = newX;
      field.yPercent = newY;
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      this.cdr.detectChanges(); // Sync with Angular data
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  });

  this.renderer.appendChild(pageDiv, box);
}

  sendForSignature() {
    const fileName = localStorage.getItem("fileName");
    if (!fileName) {
      alert('Please upload document first.');
      return;
    }

    const links: string[] = [];

    this.participants.forEach(p => {
      const myBoxes = this.fields.filter(f => f.participantEmail === p.email);
      if (myBoxes.length === 0) return;

      const token = `${btoa(p.email)}-${Date.now()}`;
      const link = `${window.location.origin}/sign/${token}`;
      links.push(link);

      const payload = {
        name: p.name,
        email: p.email,
        token,
        fileName,
        status: 'PENDING',
        fields: myBoxes.map(f => ({
          id: f.id,
          xPercent: f.xPercent,
          yPercent: f.yPercent,
          page: f.page,
          participant: f.participant,
          participantEmail: f.participantEmail,
          signature: f.signature || ''
        }))
      };

      localStorage.setItem(`sign-data-${token}`, JSON.stringify(payload));

      this.api.addParticipant(payload).subscribe({
        next: () => {
          console.log(`Participant ${p.email} added with token`, token);
        },
        error: (err) => {
          console.error('Failed to add participant', err);
        }
      });
    });

    if (links.length) {
      alert('Send these links to participants:\n' + links.join('\n'));
    } else {
      alert('No signature fields were assigned; nothing sent.');
      return;
    }

    this.router.navigate(['/dashboard']);
  }
}