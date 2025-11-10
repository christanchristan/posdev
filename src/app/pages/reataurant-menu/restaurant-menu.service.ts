import { Injectable } from "@angular/core";
import { Observable, Subscription } from "rxjs";
import { catchError, map, tap } from "rxjs/operators";

import { ResourceEndpointService } from "../../endpoints/resource-endpoint.service";
import { HttpService } from "../../service/http.service";

import { BaseService } from "../../shared/base.service";
import { ProtectedService } from "../protected.service";
import { AuthService } from "../../service/auth.service";
import { UploadImage } from "../../models/upload.model";
import { RetaurantMenuCreate } from "../../models/restaurant-menu/restaurant-ment-create.model";
import { RestaurantMenu } from "../../models/restaurant-menu/restaurant-menu.model";
import { RestaurantMenuPagination } from "../../models/restaurant-menu/restaurant-menu-pag.model";
import { RestaurantMenuUpdate } from "../../models/restaurant-menu/restaurant-menu-update.model";

@Injectable({
  providedIn: "root",
})
export class RestaurantMenuService extends BaseService {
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

  public getRestaurantMenus(page: number, pageSize: number): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetRestaurantMenuUri;
    searchUrl = `${baseUrl}?page=${page}&pageSize=${pageSize}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  uploadImage(file: File): Observable<UploadImage> {
    const formData: FormData = new FormData();
    formData.append("avatar", file, file.name.replace(/\s+/g, ""));
    return this.http
      .post(
        `${this.resEndpoint.GetRestaurantMenuUri}/upload`,
        formData,
        this.protectedService.getHttpOptionsForImage(this.token)
      )
      .pipe(
        tap((response: any) => {}),
        map((response: UploadImage) => response),
        catchError(this.handleError)
      );
  }

  public create(
    newRetaurantMenu: RetaurantMenuCreate
  ): Observable<RestaurantMenu> {
    return this.http
      .post(
        this.resEndpoint.GetRestaurantMenuUri,
        newRetaurantMenu,
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  public edit(newRetaurantMenu: RestaurantMenuUpdate): Observable<RestaurantMenu> {
    return this.http
      .patch(
        this.resEndpoint.GetRestaurantMenuUri,
        newRetaurantMenu,
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  public delete(id: string): Observable<any> {
    return this.http
      .delete(this.resEndpoint.getRestaurantMenuDeleteUri(id), this.httpOptions)
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  public getRestaurantMenuByStore(
    storeId: string,
    companyId: string,
    page: number,
    pageSize: number
  ): Observable<RestaurantMenuPagination> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetRestaurantMenuUri;
    searchUrl = `${baseUrl}/company/${companyId}/store/${storeId}?page=${page}&pageSize=${pageSize}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public getRestaurantMenuById(productID: string): Observable<RestaurantMenu> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetRestaurantMenuUri;
    searchUrl = `${baseUrl}/${productID}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  getRestaurantMenuImage() {
    return `${this.resEndpoint.GetRestaurantMenuUri}/image`;
  }
}
