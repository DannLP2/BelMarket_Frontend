import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ChatMessage {
  text: string;
  segments?: { type: 'text' | 'link' | 'image' | 'bold' | 'italic' | 'list-item'; content: string; url?: string }[];
  isBot: boolean;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/chatbot`;

  askBot(message: string, role: string = 'CLIENT'): Observable<{ response: string }> {
    return this.http.post<{ response: string }>(`${this.apiUrl}/ask`, { message, role });
  }
}
