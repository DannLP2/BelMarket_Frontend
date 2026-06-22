import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MediaUsage {
  type: string;
  detail: string;
  name: string;
  url: string;
}

export interface MediaItem {
  publicId: string;
  url: string;
  format: string;
  bytes: number;
  createdAt: string;
  inUse: boolean;
  usedIn?: MediaUsage[];
}

@Injectable({
  providedIn: 'root'
})
export class MediaService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/media`;

  getAllMedia(): Observable<MediaItem[]> {
    return this.http.get<MediaItem[]>(this.apiUrl);
  }

  deleteMedia(publicId: string): Observable<void> {
    return this.http.delete<void>(this.apiUrl, { params: { publicId } });
  }

  deleteMediaBulk(publicIds: string[]): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/bulk`, { body: publicIds });
  }
}
