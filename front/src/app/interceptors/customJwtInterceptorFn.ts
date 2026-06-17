import { HttpEvent, HttpHandlerFn, HttpRequest } from "@angular/common/http";
import { Observable } from "rxjs";
import { SessionService } from "../core/service/session.service";
import { inject } from "@angular/core";

// Typage du retour : Observable<HttpEvent<unknown>>
export function customJwtInterceptorFn(
  request: HttpRequest<unknown>, 
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {
  const sessionService = inject(SessionService);
  
  if (sessionService.isLogged && sessionService.sessionInformation?.token) {
    request = request.clone({
      setHeaders: {
        Authorization: `Bearer ${sessionService.sessionInformation.token}`,
      },
    });
  }
  
  return next(request);
}