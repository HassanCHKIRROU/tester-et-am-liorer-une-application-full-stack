import { OnDestroy, Directive } from '@angular/core';
import { Subject } from 'rxjs';

/**
 * Mixin pour gérer automatiquement le désabonnement des Observables
 * Utilisation : export class MonComponent extends UnsubscribeMixin implements OnDestroy
 */
@Directive()
export abstract class UnsubscribeMixin implements OnDestroy {
  protected destroy$ = new Subject<void>();

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}