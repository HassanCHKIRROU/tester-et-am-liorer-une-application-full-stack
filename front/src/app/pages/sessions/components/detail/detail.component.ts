import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil, switchMap, forkJoin } from 'rxjs';
import { Teacher } from '../../../../core/models/teacher.interface';
import { SessionService } from '../../../../core/service/session.service';
import { TeacherService } from '../../../../core/service/teacher.service';
import { Session } from '../../../../core/models/session.interface';
import { SessionApiService } from '../../../../core/service/session-api.service';
import { MaterialModule } from "../../../../shared/material.module";
import { CommonModule } from "@angular/common";

@Component({
  selector: 'app-detail',
  imports: [CommonModule, MaterialModule],
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit, OnDestroy {
  //  Subject pour gérer le désabonnement
  private destroy$ = new Subject<void>();
  
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private sessionService = inject(SessionService);
  private sessionApiService = inject(SessionApiService);
  private teacherService = inject(TeacherService);
  private matSnackBar = inject(MatSnackBar);
  private router = inject(Router);

  public session: Session | undefined;
  public teacher: Teacher | undefined;
  public isParticipate = false;
  public isAdmin = false;
  public sessionId!: string;
  public userId!: string;

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.sessionId = id;
    } else {
      this.router.navigate(['/sessions']);
    }
    
    this.isAdmin = this.sessionService.sessionInformation?.admin ?? false;
    this.userId = this.sessionService.sessionInformation?.id?.toString() ?? '';
  }

  ngOnInit(): void {
    if (this.sessionId) {
      this.fetchSession();
    }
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
    if (!confirm('Are you sure you want to delete this session?')) {
      return;
    }

    // Ajout de takeUntil pour le désabonnement
    this.sessionApiService
      .delete(this.sessionId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (): void => {
          this.matSnackBar.open('Session deleted !', 'Close', { duration: 3000 });
          this.router.navigate(['sessions']);
        },
        error: (error: Error): void => {
          console.error('Error deleting session:', error);
          this.matSnackBar.open('Error deleting session', 'Close', { duration: 3000 });
        }
      });
  }

  public participate(): void {
    //  Ajout de takeUntil pour le désabonnement
    this.sessionApiService.participate(this.sessionId, this.userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (): void => {
          this.fetchSession();
        },
        error: (error: Error): void => {
          console.error('Error participating:', error);
          this.matSnackBar.open('Error participating in session', 'Close', { duration: 3000 });
        }
      });
  }

  public unParticipate(): void {
    // Ajout de takeUntil pour le désabonnement
    this.sessionApiService.unParticipate(this.sessionId, this.userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (): void => {
          this.fetchSession();
        },
        error: (error: Error): void => {
          console.error('Error unparticipating:', error);
          this.matSnackBar.open('Error leaving session', 'Close', { duration: 3000 });
        }
      });
  }

  private fetchSession(): void {
    //  Utilisation de switchMap pour chaîner les appels
    this.sessionApiService
      .detail(this.sessionId)
      .pipe(
        takeUntil(this.destroy$),
        switchMap((session: Session) => {
          this.session = session;
          this.isParticipate = session.users.some(u => u === this.sessionService.sessionInformation?.id);
          return this.teacherService.detail(session.teacher_id.toString());
        })
      )
      .subscribe({
        next: (teacher: Teacher): void => {
          this.teacher = teacher;
        },
        error: (error: Error): void => {
          console.error('Error fetching session:', error);
          this.matSnackBar.open('Error loading session details', 'Close', { duration: 3000 });
        }
      });
  }
}