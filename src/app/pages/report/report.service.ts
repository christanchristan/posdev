import { Injectable } from "@angular/core";
import { Observable, Subscription, from } from "rxjs";
import { catchError, map } from "rxjs/operators";

import { ResourceEndpointService } from "../../endpoints/resource-endpoint.service";
import { HttpService } from "../../service/http.service";

import { BaseService } from "../../shared/base.service";
import { ProtectedService } from "../protected.service";
import { AuthService } from "../../service/auth.service";

@Injectable({
  providedIn: "root",
})
export class ReportService extends BaseService {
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

  public getStoresByCompanyIdReport(
    companyId: string,
    page: number,
    pageSize: number
  ): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetStoreReportUri;
    let companyIdModified = companyId.replace(/["']/g, "");
    searchUrl = `${baseUrl}/report/companyId/${companyIdModified}/store/0?page=${page}&pageSize=${pageSize}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public getSuppliersByCompanyIdReport(
    companyId: string,
    supplierId: string,
    page: number,
    pageSize: number
  ): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetSupplierReportUri;
    let companyIdModified = companyId.replace(/["']/g, "");
    searchUrl = `${baseUrl}/companyId/${companyIdModified}/supplier/${supplierId}?page=${page}&pageSize=${pageSize}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public getCustomersByCompanyIdReport(
    companyId: string,
    customerId: string,
    page: number,
    pageSize: number,
    fromDate: string,
    toDate: string
  ): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetCustomerReportUri;
    let companyIdModified = companyId.replace(/["']/g, "");
    searchUrl = `${baseUrl}/companyId/${companyIdModified}/customer/${customerId}/fromDate/${fromDate}/toDate/${toDate}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public getPurchaseBySuppliers(
    companyId: string,
    supplierId: string,
    fromDate: string,
    toDate: string,
    page: number,
    pageSize: number
  ): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetPurchaseBySupplierReportUri;
    let companyIdModified = companyId.replace(/["']/g, "");
    searchUrl = `${baseUrl}/companyId/${companyIdModified}/supplierId/${supplierId}/fromDate/${fromDate}/toDate/${toDate}?page=${page}&pageSize=${pageSize}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public getSalesByCustomerIdReport(
    companyId: string,
    customerId: string,
    fromDate: string,
    toDate: string
  ): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetSalesByCustomerReportUri;
    let companyIdModified = companyId.replace(/["']/g, "");
    searchUrl = `${baseUrl}/companyId/${companyIdModified}/customerId/${customerId}/fromDate/${fromDate}/toDate/${toDate}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public getProductsByCompanyIdReport(
    companyId: string,
    productId: string
  ): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetProductsByCompanyReportUri;
    let companyIdModified = companyId.replace(/["']/g, "");
    searchUrl = `${baseUrl}/companyId/${companyIdModified}/productId/${productId}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public getIncomeStatement(
    companyId: string,
    fromDate: string,
    toDate: string
  ): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetIncomeStatementReportUri;
    let companyIdModified = companyId.replace(/["']/g, "");
    searchUrl = `${baseUrl}/companyId/${companyIdModified}/fromDate/${fromDate}/toDate/${toDate}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  public getGeneralLedger(
    companyId: string,
    fromDate: string,
    toDate: string
  ): Observable<any> {
    let searchUrl: string;
    const baseUrl = this.resEndpoint.GetGeneralLedgerReportUri;
    let companyIdModified = companyId.replace(/["']/g, "");
    searchUrl = `${baseUrl}/companyId/${companyIdModified}/fromDate/${fromDate}/toDate/${toDate}`;

    return this.http.get(searchUrl, this.httpOptions).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }
}
