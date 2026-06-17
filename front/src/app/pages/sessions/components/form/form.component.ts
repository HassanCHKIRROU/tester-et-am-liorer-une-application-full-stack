import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil, Observable } from 'rxjs';
import { SessionService } from '../../../../core/service/session.service';
import { TeacherService } from '../../../../core/service/teacher.service';
import { Session } from '../../../../core/models/session.interface';
import { SessionApiService } from '../../../../core/service/session-api.service';
import { Teacher } from '../../../../core/models/teacher.interface';
import { MaterialModule } from "../../../../shared/material.module";
import { CommonModule } from "@angular/common";

@Component({
  selector: 'app-form',
  imports: [CommonModule, MaterialModule],
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.scss']
})
export class FormComponent implements OnInit, OnDestroy {
  //  Subject pour gérer le désabonnement
  private destroy$ = new Subject<void>();
  
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private matSnackBar = inject(MatSnackBar);
  private sessionApiService = inject(SessionApiService);
  private sessionService = inject(SessionService);
  private teacherService = inject(TeacherService);
  private router = inject(Router);

  public onUpdate = false;
  public sessionForm!: FormGroup;
  public teachers$: Observable<Teacher[]> = this.teacherService.all();
  private id: string | null = null;

  ngOnInit(): void {
    //  Vérification des droits admin
    if (!this.sessionService.sessionInformation?.admin) {
      this.router.navigate(['/sessions']);
      return;
    }

    //  Détection du mode update
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.onUpdate = true;
      //  Ajout de takeUntil pour le désabonnement
      this.sessionApiService
        .detail(this.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (session: Session): void => {
            this.initForm(session);
          },
          error: (error: Error): void => {
            console.error('Error fetching session for update:', error);
            this.matSnackBar.open('Error loading session', 'Close', { duration: 3000 });
            this.router.navigate(['sessions']);
          }
        });
    } else {
      this.initForm();
    }
  }

  //  Méthode ngOnDestroy pour nettoyer les subscriptions
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public submit(): void {
    if (this.sessionForm.invalid) {
      return;
    }

    const session = this.sessionForm.value as Session;

    if (!this.onUpdate) {
      //  Ajout de takeUntil pour le désabonnement
      this.sessionApiService
        .create(session)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (): void => {
            this.exitPage('Session created !');
          },
          error: (error: Error): void => {
            console.error('Error creating session:', error);
            this.matSnackBar.open('Error creating session', 'Close', { duration: 3000 });
          }
        });
    } else if (this.id) {
      //  Ajout de takeUntil pour le désabonnement
      this.sessionApiService
        .update(this.id, session)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (): void => {
            this.exitPage('Session updated !');
          },
          error: (error: Error): void => {
            console.error('Error updating session:', error);
            this.matSnackBar.open('Error updating session', 'Close', { duration: 3000 });
          }
        });
    }
  }

  private initForm(session?: Session): void {
    this.sessionForm = this.fb.group({
      name: [
        session?.name ?? '',
        [Validators.required]
      ],
      date: [
        session ? new Date(session.date).toISOString().split('T')[0] : '',
        [Validators.required]
      ],
      teacher_id: [
        session?.teacher_id ?? '',
        [Validators.required]
      ],
      description: [
        session?.description ?? '',
        [
          Validators.required,
          Validators.maxLength(2000)
        ]
      ],
    });
  }

  private exitPage(message: string): void {
    this.matSnackBar.open(message, 'Close', { duration: 3000 });
    this.router.navigate(['sessions']);
  }
}