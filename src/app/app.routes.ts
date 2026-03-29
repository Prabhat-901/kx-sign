import { Routes } from '@angular/router';

import { UploadDocumentComponent } from './pages/upload-document/upload-document';
import { AddParticipantsComponent } from './pages/add-participants/add-participants';
import { ManageSignatureComponent } from './pages/manage-signature/manage-signature';
import { ReviewSendComponent } from './pages/review-send/review-send';

export const routes: Routes = [
  { path: '', component: UploadDocumentComponent },
  { path: 'participants', component: AddParticipantsComponent },
  { path: 'manage-signature', component: ManageSignatureComponent },
  { path: 'review', component: ReviewSendComponent },
  
  {
  path:'sign/:token',
  loadComponent:()=>import('./pages/sign-document/sign-document')
  .then(m=>m.SignDocumentComponent)
}
  
];