import { Component, OnInit, Renderer2, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SignDialogComponent } from '../manage-signature/sign-dialog';
import { NgxExtendedPdfViewerModule, PageRenderedEvent } from 'ngx-extended-pdf-viewer';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sign-document',
  standalone: true,
  imports: [CommonModule, NgxExtendedPdfViewerModule, MatDialogModule],
  templateUrl: './sign-document.html',
  styleUrls: ['./sign-document.scss']
})
export class SignDocumentComponent implements OnInit {
  token: string = '';
  pdfUrl: string = '';
  fields: any[] = [];

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private dialog: MatDialog,
    private renderer: Renderer2,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.token = this.route.snapshot.params['token'];

    if (!this.token) {
      console.error('Missing token');
      return;
    }

    // Try server first
    this.api.getParticipantByToken(this.token).subscribe({
      next: (res: any) => {
        if (!res || !res.fileName) {
          console.warn('No participant data from API, falling back to localStorage', res);
          this.fallbackFromLocalStorage();
          return;
        }

        this.pdfUrl = `http://localhost:8080/api/document/view/${encodeURIComponent(res.fileName)}`;
        this.fields = Array.isArray(res.fields) ? res.fields : [];

        if (this.fields.length === 0) {
          console.warn('No fields in response; fallback to localStorage');
          this.fallbackFromLocalStorage();
        }

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('API Error:', err);
        this.fallbackFromLocalStorage();
      }
    });
  }

onPageRendered(event: PageRenderedEvent) {
  const pageNum = event.pageNumber;
  const pageDiv = event.source.div as HTMLElement;

  // Wait for the PDF viewer to finalize the 613px width
  setTimeout(() => {
    this.renderer.setStyle(pageDiv, 'position', 'relative');
    this.renderer.setStyle(pageDiv, 'display', 'block');
    const pageFields = this.fields.filter(f => f.page == pageNum);
    pageFields.forEach(field => this.createSignatureBox(pageDiv, field));
  }, 200); // 200ms delay to ensure the DOMRect is stable
}

  private createSignatureBox(pageDiv: HTMLElement, field: any) {
    // SAFETY CHECK: If ID is null, use a timestamp so toString() doesn't crash
    const fieldId = field.id ? field.id.toString() : Math.random().toString(36).substr(2, 9);

    // Remove old box if it exists (prevents duplicates on zoom)
    const oldBox = pageDiv.querySelector(`[data-id="${fieldId}"]`);
    if (oldBox) {
      this.renderer.removeChild(pageDiv, oldBox);
    }

    const box = this.renderer.createElement('div');
    this.renderer.setAttribute(box, 'data-id', fieldId);
    
    // Inline styles for maximum reliability
    Object.assign(box.style, {
      position: 'absolute',
      left: `${field.xPercent * 100}%`,
      top: `${field.yPercent * 100}%`,
      width: '160px',
      height: '85px',
      transform: 'translate(-50%, -50%)',
      backgroundColor: 'rgba(255, 243, 224, 0.95)',
      border: '2px dashed #ff9800',
      borderRadius: '4px',
      zIndex: '2000',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center', // Standard JS property name
      boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
      pointerEvents: 'auto'
    });

    this.updateContent(box, field);

    this.renderer.listen(box, 'click', (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!field.signature) {
        this.openSignDialog(field, box);
      }
    });

    this.renderer.appendChild(pageDiv, box);
  }

  updateContent(box: HTMLElement, field: any) {
    if (field.signature) {
      box.innerHTML = `<img src="${field.signature}" style="width:100%; height:100%; object-fit:contain;">`;
      this.renderer.setStyle(box, 'border', '2px solid #4caf50');
      this.renderer.setStyle(box, 'backgroundColor', 'white');
    } else {
      box.innerHTML = `
        <div style="text-align:center; color:#e65100; pointer-events:none;">
          <div style="font-weight:bold; font-size:12px;">SIGN HERE</div>
          <div style="font-size:10px; opacity:0.8;">${field.participant}</div>
        </div>`;
    }
  }

  openSignDialog(field: any, boxElement: HTMLElement) {
    const dialogRef = this.dialog.open(SignDialogComponent, { 
      data: field, 
      width: '500px',
      disableClose: true 
    });
    
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        field.signature = result.signature;
        this.updateContent(boxElement, field);
        this.api.signDocument({
          token: this.token,
          signatureImage: result.signature,
          fieldId: field.id
        }).subscribe();
      }
    });
  }

  private fallbackFromLocalStorage() {
    const raw = localStorage.getItem(`sign-data-${this.token}`);
    if (!raw) {
      console.warn('No localStorage entry found for token', this.token);
      return;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.fileName) {
      console.error('Invalid local storage payload', parsed);
      return;
    }

    this.pdfUrl = `http://localhost:8080/api/document/view/${encodeURIComponent(parsed.fileName)}`;
    this.fields = Array.isArray(parsed.fields) ? parsed.fields : [];
    this.cdr.detectChanges();
  }

  downloadPDF() {
    window.open(`http://localhost:8080/api/document/download/${this.token}`, '_blank');
  }
}