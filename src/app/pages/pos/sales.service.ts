import { Observable, Subscription } from "rxjs";
import { catchError, map, tap } from "rxjs/operators";
import { ResourceEndpointService } from "../../endpoints/resource-endpoint.service";
import { HttpService } from "../../service/http.service";
import { ProtectedService } from "../protected.service";
import { BaseService } from "../../shared/base.service";
import { AuthService } from "../../service/auth.service";
import { CreateSales } from "../../models/sales/create_sales.model";
import { SalesResponsePagination } from "../../models/sales/sales_response_pag.model";
import { OrdersResponsePagination } from "../../models/order/order_response_pag.model";
import { CounterSalesResponsePagination } from "../../models/sales/sales_counter_pag.model";
import { SalesReturn } from "../../models/sales/sales_return.model";
import { Injectable } from "@angular/core";
import { Create } from "../../models/create.model";
import { DatePipe } from "@angular/common";
import { CreateSalesReturn } from "../../models/sales/create_sales_return.model";
import { SalesResponse } from "../../models/sales/sales_response.model";
import { MenuPagination } from "../../models/menu/menu.pag";
import { ExtraPagination } from "../../models/menu/extras.pag";
import { ResturantOrderPagination } from "../../models/resturant/resturantOrder.pag.model";
import { ResturantOrder } from "../../models/resturant/resturantOrder.model";

@Injectable({ providedIn: "root" })
export class SalesService extends BaseService {
  httpOptions: any;
  token: any;
  subscription: Subscription | any;
  companyId!: string;
  storeId!: string;
  constructor(
    private resEndpoint: ResourceEndpointService,
    private http: HttpService,
    private protectedService: ProtectedService,
    private datePipe: DatePipe,
    private authService: AuthService
  ) {
    super();
    this.token = this.authService.getToken;
    this.companyId = this.authService.getCompanyId;
    this.storeId = this.authService.getStoreId;
    this.httpOptions = this.protectedService.getHttpOptions(this.token);
  }

  getCurrentDate(): string {
    const currentDate = new Date();
    return this.datePipe.transform(currentDate, "yyyy-MM-dd") || "";
  }

  resturantOrder(sales: CreateSales): Observable<any> {
    return this.http
      .post(
        `${this.resEndpoint.GetRestaurantOrderUri}`,
        sales,
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  getAllOrder(
    page: number,
    pageSize: number
  ): Observable<OrdersResponsePagination> {
    return this.http
      .get(
        `${this.resEndpoint.GetRestaurantOrderUri}?page=${page}&pageSize=${pageSize}`,
        this.httpOptions
      )
      .pipe(
        map((response: OrdersResponsePagination) => response),
        catchError(this.handleError)
      );
  }

  getOrder(
    page: number,
    pageSize: number
  ): Observable<SalesResponsePagination> {
    return this.http
      .get(
        `${this.resEndpoint.GetSalesUri}?page=${page}&pageSize=${pageSize}`,
        this.httpOptions
      )
      .pipe(
        map((response: SalesResponsePagination) => response),
        catchError(this.handleError)
      );
  }

  salesReturn(
    salesReturn: SalesReturn,
    transactionCode: string
  ): Observable<any> {
    return this.http
      .post(
        `${this.resEndpoint.GetSalesReturnUri}/offline/${transactionCode}`,
        salesReturn,
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  getOrderByStore(
    page: number,
    pageSize: number,
    from: string,
    to: string,
    salesCode: string,
    storeId: string
  ): Observable<ResturantOrderPagination> {
    return this.http
      .get(
        `${this.resEndpoint.GetRestaurantOrderUri}/store/${storeId}/salescode/${salesCode}?fromDate=${from}&toDate=${to}&page=${page}&pageSize=${pageSize}`,
        this.httpOptions
      )
      .pipe(
        map((response: ResturantOrderPagination) => response),
        catchError(this.handleError)
      );
  }

  getSalesOrderByCompany(
    companyId: string,
    salesCode: string,
    page: number,
    pageSize: number,
    from: string,
    to: string
  ): Observable<any> {
    return this.http
      .get(
        `${this.resEndpoint.GetSalesUri}/company/${companyId}/salescode/${salesCode}/fromDate/${from}/toDate/${to}?page=${page}&pageSize=${pageSize}`,
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  getOrderByStoreForCounter(
    page: number,
    pageSize: number,
    paymentstatus: number,
    storeId: string
  ): Observable<ResturantOrderPagination> {
    return this.http
      .get(
        // {{endpoint}}/sales/store/{{storeId}}/paymentstatus/0?page={{page}}&pageSize={{pageSize}}
        `${this.resEndpoint.GetRestaurantOrderUri}/store/${storeId}/paymentstatus/${paymentstatus}/?page=${page}&pageSize=${pageSize}`,
        this.httpOptions
      )
      .pipe(
        map((response: ResturantOrderPagination) => response),
        catchError(this.handleError)
      );
  }

  getOrderByStoreFilter(
    page: number,
    pageSize: number,
    orderType: string,
    orderStatus: string,
    storeId: string
  ): Observable<ResturantOrderPagination> {
    return this.http
      .get(
        `${this.resEndpoint.GetRestaurantOrderUri}/store/${storeId}/type/${orderType}/status/${orderStatus}?page=${page}&pageSize=${pageSize}`,
        this.httpOptions
      )
      .pipe(
        map((response: ResturantOrderPagination) => response),
        catchError(this.handleError)
      );
  }

  startOrder(orderId: string, create: Create): Observable<any> {
    return this.http
      .patch(
        `${this.resEndpoint.GetRestaurantOrderUri}/prepare/${orderId}`,
        create,
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  completeOrder(orderId: string, create: Create): Observable<any> {
    return this.http
      .patch(
        `${this.resEndpoint.GetRestaurantOrderUri}/complete/${orderId}`,
        create,
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  cancelOrder(orderId: string, create: Create): Observable<any> {
    return this.http
      .patch(
        `${this.resEndpoint.GetRestaurantOrderUri}/cancel/${orderId}`,
        create,
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  completePayment(orderId: string, create: Create): Observable<any> {
    return this.http
      .patch(
        `${this.resEndpoint.GetRestaurantOrderUri}/paymentstatus/${orderId}`,
        create,
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  returnSales(
    returnSales: CreateSalesReturn,
    transactionCode: string
  ): Observable<any> {
    return this.http
      .post(
        `${this.resEndpoint.GetSalesReturnUri}/offline/${transactionCode}`,
        returnSales,
        this.httpOptions
      )
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  getOrderByOrderCode(orderCode: any): Observable<ResturantOrder> {
    return this.http
      .get(
        `${this.resEndpoint.GetRestaurantOrderUri}/salescode/${orderCode}`,
        this.httpOptions
      )
      .pipe(
        map((response: ResturantOrder) => response),
        catchError(this.handleError)
      );
  }

  getMenuByStore(
    companyId: string,
    storeId: string,
    page: number,
    pageSize: number
  ): Observable<MenuPagination> {
    return this.http
      .get(
        `${this.resEndpoint.GetRestaurantMenuUri}/company/${companyId}/store/${storeId}?page=${page}&pageSize=${pageSize}`,
        this.httpOptions
      )
      .pipe(
        map((response: MenuPagination) => response),
        catchError(this.handleError)
      );
  }

  getExtrasByStore(
    companyId: string,
    storeId: string,
    page: number,
    pageSize: number
  ): Observable<ExtraPagination> {
    return this.http
      .get(
        `${this.resEndpoint.GetRestaurantExtraUri}/company/${companyId}/store/${storeId}?page=${page}&pageSize=${pageSize}`,
        this.httpOptions
      )
      .pipe(
        map((response: ExtraPagination) => response),
        catchError(this.handleError)
      );
  }

  getMenuImage() {
    return `${this.resEndpoint.GetRestaurantMenuUri}/image`;
  }
}
