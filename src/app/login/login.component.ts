import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  password = '';
  errorMessage: string | null = null;
  isLoading = false;

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    if (!this.password) return;
    this.isLoading = true;
    this.errorMessage = null;

    this.authService.login(this.password).subscribe(res => {
      this.isLoading = false;
      if (res.success) {
        this.router.navigate(['/admin']);
      } else {
        this.errorMessage = res.error || 'Login failed';
      }
    });
  }
}
