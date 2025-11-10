import { Injectable } from "@angular/core";
import { Observable, Subscription } from "rxjs";
import { catchError, map } from "rxjs/operators";

import { ResourceEndpointService } from "../../endpoints/resource-endpoint.service";
import { HttpService } from "../../service/http.service";

import { BaseService } from "../../shared/base.service";
import { ProtectedService } from "../protected.service";
import { AuthService } from "../../service/auth.service";
import { CreateExtras } from "../../models/extras/create-extras.model";
import { Extras } from "../../models/extras/extras.model";
import { tap } from "rxjs/operators";

@Injectable({
  providedIn: 'root'
})
export class ExtrasServiceService extends BaseService {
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

  public getExtras(page: number, pageSize: number): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetExtrasUri;
    searchUrl = `${baseUrl}?page=${page}&pageSize=${pageSize}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public getExtrasByStore(
    companyId: string,
    storeId: string,
    page: number,
    pageSize: number
  ): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetExtrasUri;
    let companyIdModified = companyId.replace(/["']/g, "");
    let storeIdModified = storeId.replace(/["']/g, "");
    searchUrl = `${baseUrl}/company/${companyIdModified}/store/${storeIdModified}?page=${page}&pageSize=${pageSize}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public create(newExtra: CreateExtras): Observable<Extras> {
    return this.http
      .post(this.resEndpoint.GetExtrasUri, newExtra, this.httpOptions)
      .pipe(
        tap((response: Extras) => {}),
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  public edit(newExtra: Extras): Observable<Extras> {
    return this.http
      .patch(`${this.resEndpoint.GetExtrasUri}/update`, newExtra, this.httpOptions)
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  public delete(modifierId: string, userId: string): Observable<any> {
    return this.http
      .delete(this.resEndpoint.GetExtrasDeleteUri(modifierId, userId), this.httpOptions)
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }
}
