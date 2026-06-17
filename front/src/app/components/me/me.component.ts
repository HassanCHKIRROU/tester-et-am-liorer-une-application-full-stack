import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { User } from '../../core/models/user.interface';
import { SessionService } from '../../core/service/session.service';
import { UserService } from '../../core/service/user.service';
import { MaterialModule } from "../../shared/material.module";
import { CommonModule } from "@angular/common";

@Component({
  selector: 'app-me',
  imports: [CommonModule, MaterialModule],
  templateUrl: './me.component.html',
  styleUrls: ['./me.component.scss']
})
export class MeComponent implements OnInit, OnDestroy {
  //  Subject pour gérer le désabonnement
  private destroy$ = new Subject<void>();
  
  private router = inject(Router);
  private sessionService = inject(SessionService);
  private matSnackBar = inject(MatSnackBar);
  private userService = inject(UserService);
  
  public user: User | undefined;

  ngOnInit(): void {
    const userId = this.sessionService.sessionInformation?.id;
    
    if (!userId) {
      this.router.navigate(['/login']);
      return;
    }

    //  Ajout de takeUntil pour le désabonnement
    this.userService
      .getById(userId.toString())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (user: User) => {
          this.user = user;
        },
        error: (error: Error) => {
          console.error('Error fetching user:', error);
          this.matSnackBar.open('Error loading user profile', 'Close', { duration: 3000 });
        }
      });
  }

  //  Méthode ngOnDestroy pour nettoyer les subscriptions
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public back(): void {
    window.history.back();
  }

  public delete(): void {
    const userId = this.sessionService.sessionInformation?.id;
    
    if (!userId) {
      return;
    }

    if (!confirm('Are you sure you want to delete your account?')) {
      return;
    }

    // Ajout de takeUntil pour le désabonnement
    this.userService
      .delete(userId.toString())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (): void => {
          this.matSnackBar.open('Your account has been deleted !', 'Close', { duration: 3000 });
          this.sessionService.logOut();
          this.router.navigate(['/']);
        },
        error: (error: Error) => {
          console.error('Error deleting user:', error);
          this.matSnackBar.open('Error deleting account', 'Close', { duration: 3000 });
        }
      });
  }
}