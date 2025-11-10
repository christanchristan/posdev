import { Injectable } from "@angular/core";
import { BaseService } from "../../shared/base.service";
import { Observable, Subscription } from "rxjs";
import { catchError, map } from "rxjs/operators";

import { ResourceEndpointService } from "../../endpoints/resource-endpoint.service";
import { HttpService } from "../../service/http.service";
import { ProtectedService } from "../protected.service";
import { AuthService } from "../../service/auth.service";
import { Modifier } from "../../models/modifiers/modifiers.model";
import { ModifierCreate } from "../../models/modifiers/create_modifiers.model";
import { tap } from "rxjs/operators";

@Injectable({
  providedIn: "root",
})
export class ModifierService extends BaseService {
  httpOptions: any;
  token: any;
  subscription: Subscription | any;

  constructor(
    private resEndpoint: ResourceEndpointService,
    private http: HttpService,
    private protectedService: ProtectedService,
    private authService: AuthService
  ) {
    super();
    this.token = this.authService.getToken;
    this.httpOptions = this.protectedService.getHttpOptions(this.token);
  }

  public getModifier(page: number, pageSize: number): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetModifierUri;
    searchUrl = `${baseUrl}?page=${page}&pageSize=${pageSize}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public getModifierByCompanyId(
    companyId: string,
    page: number,
    pageSize: number
  ): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetModifierUri;
    let companyIdModified = companyId.replace(/["']/g, "");
    searchUrl = `${baseUrl}/company/${companyIdModified}?page=${page}&pageSize=${pageSize}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public create(newModifier: ModifierCreate): Observable<Modifier> {
    return this.http
      .post(this.resEndpoint.GetModifierUri, newModifier, this.httpOptions)
      .pipe(
        tap((response: Modifier) => {}),
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  public edit(newModifier: Modifier): Observable<Modifier> {
    return this.http
      .patch(this.resEndpoint.GetModifierUri, newModifier, this.httpOptions)
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  public delete(id: string, userId: string): Observable<any> {
    return this.http
      .delete(
        this.resEndpoint.GetModifierDeleteUri(id, userId),
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }
}
