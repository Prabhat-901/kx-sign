import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Upload PDF
 uploadDocument(file: File){

const formData = new FormData();

formData.append("file",file);

return this.http.post(
"http://localhost:8080/api/document/upload",
formData
);


}

  // Add participant
  addParticipant(data: any): Observable<any> {

    return this.http.post(`${this.baseUrl}/participants/add`, data);
  }

  // Sign document
  signDocument(data: any): Observable<any> {

    return this.http.post(`${this.baseUrl}/sign`, data);
  }
  getParticipantByToken(token:string){
  return this.http.get("http://localhost:8080/api/participants/token/"+token);
}

  saveParticipant(data:any){
return this.http.post("http://localhost:8080/api/participants/add",data);
}

}