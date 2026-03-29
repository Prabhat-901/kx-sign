import { Component, Inject } from '@angular/core';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { SignatureField } from '../../services/document';

@Component({
  selector: 'app-sign-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Sign for {{data.participant}}</h2>
    <mat-dialog-content>
      <canvas #signCanvas width="400" height="200" (mousedown)="startSign($event,signCanvas)" (mousemove)="draw($event,signCanvas)" (mouseup)="stopSign()" (mouseleave)="stopSign()"></canvas>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button (click)="clear()">Clear</button>
      <button mat-button (click)="save(signCanvas)">Save</button>
      <button mat-button mat-dialog-close>Cancel</button>
    </mat-dialog-actions>
  `,
  styles: [`canvas { border: 1px solid #ccc; display: block; margin: 10px 0; }`]
})
export class SignDialogComponent {
  drawing = false;

  constructor(
    public dialogRef: MatDialogRef<SignDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: SignatureField
  ) {}

  startSign(event: MouseEvent, canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.drawing = true;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(event.offsetX, event.offsetY);
  }

  draw(event: MouseEvent, canvas: HTMLCanvasElement) {
    if (!this.drawing) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(event.offsetX, event.offsetY);
    ctx.stroke();
  }

  stopSign() {
    this.drawing = false;
  }

  clear() {
    const canvas = document.querySelector('canvas') as HTMLCanvasElement;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  save(canvas: HTMLCanvasElement) {
    const dataUrl = canvas.toDataURL('image/png');
    this.data.signature = dataUrl;
    this.dialogRef.close(this.data);
  }
}