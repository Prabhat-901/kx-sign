import { Injectable } from '@angular/core';

export interface Participant {
  name: string;
  email: string;
}

export interface SignatureField {
  id?: number;

  // ✅ NEW (percentage based)
  xPercent: number;
  yPercent: number;

  page: number;

  participant: string;
  participantEmail: string;

  signature?: string;
  locked?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class DocumentService {

  // PDF
  pdfFile: File | null = null;
  pdfUrl: string = '';

  // Participants
  participants: Participant[] = [];

  // Signature Fields
  fields: SignatureField[] = [];

  private fieldCounter = 0;

  constructor(){

    const savedPdf = localStorage.getItem("pdfUrl");

    if(savedPdf){
      this.pdfUrl = savedPdf;
    }

  }

  // ===============================
  // SET DOCUMENT
  // ===============================
setDocument(file: File) {

  this.pdfFile = file;

  this.pdfUrl = URL.createObjectURL(file);

  localStorage.setItem("pdfUrl", this.pdfUrl);

  localStorage.setItem("fileName", file.name);   // ⭐ THIS FIX
}

  // ===============================
  // SET PARTICIPANTS
  // ===============================
  setParticipants(data: Participant[]) {

    this.participants = data;

  }

  // ===============================
  // ADD SIGNATURE FIELD
  // ===============================
  addField(field: SignatureField) {

    field.id = ++this.fieldCounter;

    this.fields.push(field);

  }

  // ===============================
  // REMOVE FIELD
  // ===============================
  removeField(id: number) {

    this.fields = this.fields.filter(f => f.id !== id);

  }

  // ===============================
  // UPDATE FIELD
  // ===============================
  updateField(updatedField: SignatureField) {

    const index = this.fields.findIndex(f => f.id === updatedField.id);

    if (index !== -1) {

      this.fields[index] = {
        ...this.fields[index],
        ...updatedField
      };

    }

  }

  // ===============================
  // GET ALL FIELDS
  // ===============================
  getFields(): SignatureField[] {

    return this.fields;

  }

  // ===============================
  // CLEAR DOCUMENT
  // ===============================
  reset() {

    this.pdfFile = null;
    this.pdfUrl = '';

    this.participants = [];
    this.fields = [];

    this.fieldCounter = 0;

    localStorage.removeItem("pdfUrl");

  }
  getParticipants(): Participant[] {
    return this.participants;
  }

}