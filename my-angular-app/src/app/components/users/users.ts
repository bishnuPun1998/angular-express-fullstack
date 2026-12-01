import { Component, inject } from '@angular/core';
import { ApiService } from './service/services';

@Component({
  imports: [],
  selector: 'app-users',
  styleUrl: './users.css',
  templateUrl: './users.html',
})
export class Users {
  private apiService = inject(ApiService);

  users: any[] = [];
  loading = false;
  error = '';

  ngOnInit(): void {
    this.getUsers();
  }

  getUsers(): void {
    this.loading = true;

    this.apiService.getUsers().subscribe({
      next: (response: any) => {
        this.users = response.data;
        console.log('list of service::', response);
        this.loading = false;
      },

      error: (err) => {
        console.error('API Error:', err);
        this.error = 'Failed to fetch users';
        this.loading = false;
      },
    });
  }
}
