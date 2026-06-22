import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../../models/user.model';
import { UserProfile } from '../../models/user-profile.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/users/admin`;

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  updateUserRoles(userId: number, roles: string[]): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/${userId}/roles`, roles);
  }

  updateUser(userId: number, request: any): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${userId}`, request);
  }

  updateProfile(request: any): Observable<User> {
    return this.http.put<User>(`${environment.apiUrl}/api/users/profile`, request);
  }

  uploadProfilePicture(userId: number, file: File): Observable<User> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<User>(`${this.apiUrl}/${userId}/profile-picture`, formData);
  }

  toggleUserStatus(userId: number): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/${userId}/status`, {});
  }

  getUserProfile(userId: number): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.apiUrl}/${userId}/profile`);
  }

  deleteUser(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}`);
  }
}
