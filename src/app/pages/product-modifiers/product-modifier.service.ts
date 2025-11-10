import { Injectable } from "@angular/core";
import { BaseService } from "../../shared/base.service";
import { Observable, Subscription } from "rxjs";
import { catchError, map } from "rxjs/operators";

import { ResourceEndpointService } from "../../endpoints/resource-endpoint.service";
import { HttpService } from "../../service/http.service";
import { ProtectedService } from "../protected.service";
import { AuthService } from "../../service/auth.service";
import { ProductModifier } from "../../models/product-modifier/product_modifier.model";
import { ProductModifierCreate } from "../../models/product-modifier/create_product_modifier.model";
import { tap } from "rxjs/operators";

@Injectable({
  providedIn: "root",
})
export class ProductModifierService extends BaseService {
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

  public getProductModifier(page: number, pageSize: number): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetProductModifierUri;
    searchUrl = `${baseUrl}?page=${page}&pageSize=${pageSize}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public getProductModifierByCompanyId(
    companyId: string,
    page: number,
    pageSize: number
  ): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetProductModifierUri;
    let companyIdModified = companyId.replace(/["']/g, "");
    searchUrl = `${baseUrl}/company/${companyIdModified}?page=${page}&pageSize=${pageSize}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public getProductByModifierId(
    companyId: string,
    modifierId: string
  ): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetProductModifierUri;
    let companyIdModified = companyId.replace(/["']/g, "");
    let modifierIdModfied = modifierId.replace(/["']/g, "");
    searchUrl = `${baseUrl}/company/${companyIdModified}/modifier/${modifierIdModfied}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public create(
    newProductModifier: ProductModifierCreate
  ): Observable<ProductModifier> {
    return this.http
      .post(
        this.resEndpoint.GetProductModifierUri,
        newProductModifier,
        this.httpOptions
      )
      .pipe(
        tap((response: ProductModifier) => {}),
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  public edit(
    newProductModifier: ProductModifier
  ): Observable<ProductModifier> {
    return this.http
      .patch(
        this.resEndpoint.GetProductModifierUri,
        newProductModifier,
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  public delete(id: string, userId: string): Observable<any> {
    return this.http
      .delete(
        this.resEndpoint.GetProductModifierDeleteUri(id, userId),
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }
}
