import { Component, ViewEncapsulation } from "@angular/core";
import { AppVariablesService } from "../../service/app-variables.service";
// @ts-ignore
import jsVectorMap from "jsvectormap";
import "jsvectormap/dist/maps/world.js";

import { AuthService } from "../../service/auth.service";
import { KeyService } from "../../service/key.service";
import { StorageService } from "../../service/storage.service";
import { ToastService } from "../../service/toast.service";
import { StoreService } from "../store/store.service";
import { firstValueFrom, lastValueFrom } from "rxjs";
import { SearchResult } from "../../interfaces/search-result";
import { Store } from "../../models/store/store.model";
import { MessageService } from "../../service/message.service";
import { Company } from "../../models/company/company.model";
import { ViewCompanyService } from "../company/view-company/view_company.service";
import { Customer } from "../../models/customer/customer.model";
import { CustomerService } from "../customer/customer.service";
import { RestaurantTable } from "../../models/restaurant-table/restaurant-table.model";
import { RestaurantTableService } from "../restaurant-table/restaurant-table.service";
import { SalesService } from "../pos/sales.service";
import { OrdersResponse } from "../../models/order/orders_response.model";
import { DatePipe } from "@angular/common";

@Component({
  selector: "dashboard",
  templateUrl: "./dashboard.html",
  styleUrls: ["./dashboard.css"],
  encapsulation: ViewEncapsulation.None,
})
export class DashboardPage {
  appVariables = this.appVariablesService.getAppVariables();

  statData: any = {};
  serverData: any = {};
  trafficData: any = {};
  productData: any = {};
  activityLogData: any = {};

  page = 1;
  pageSize = 10;
  pages: number[] = [];
  companyId!: string;
  userType!: string;
  busy: boolean = true;
  stores?: Store[];
  storeData!: number;
  customerNumber!: number;
  tableNumber!: number;
  companies?: Company[];
  customerData!: Customer[];
  restaurantTables!: RestaurantTable[];
  orders?: OrdersResponse[];
  ordersData!: number;

  constructor(
    private appVariablesService: AppVariablesService,
    private keyService: KeyService,
    private authService: AuthService,
    private storageService: StorageService,
    private toastService: ToastService,
    private storeService: StoreService,
    private messageService: MessageService,
    private viewCompanyService: ViewCompanyService,
    private customerService: CustomerService,
    private restaurantTableService: RestaurantTableService,
    private salesService: SalesService,
    private datePipe: DatePipe
  ) {
    this.appVariablesService.variablesReload.subscribe(() => {
      this.appVariables = this.appVariablesService.getAppVariables();
      this.statData = this.getStatData();
      this.serverData = this.getServerData();
      this.trafficData = this.getTrafficData();
      this.productData = this.getProductData();
      this.activityLogData = this.getActivityLogData();
      this.renderMap();
    });
  }

  ngOnInit() {
    this.busy = true;
    this.companyId = this.authService.getCompanyId;
    this.userType = this.storageService.getData(this.keyService.USERTYPE_NAME);
    if (this.userType == "Company User" || this.userType == "Company Admin") {
      this.getStoresByCompanyId(this.companyId);
      this.getCompaniesByCompanyId(this.companyId);
      this.getCustomersbyCompany(this.companyId);
      this.getRestaurantTablesbyCompany(this.companyId);
      this.getAllOrdersbyCompany();
    }
    if (this.userType == "POS Owner") {
      this.getAllStores();
      this.getAllComapnies();
      this.getAllCustomers();
      this.getAllRestaurantTables();
      this.getAllOrders();
    }
    this.busy = false;
  }

  callGetStatData() {
    // Call getStatData only after the stores are loaded
    this.statData = this.getStatData();
    //this.serverData = this.getServerData();
    //this.trafficData = this.getTrafficData();
    //this.productData = this.getProductData();
    //this.activityLogData = this.getActivityLogData();
    //this.renderMap();
  }

  getCurrentDate(): string {
    const currentDate = new Date();
    return this.datePipe.transform(currentDate, "yyyy-MM-dd") || "";
  }

  public getOrders(): Promise<any> {
    return firstValueFrom(
      this.salesService.getAllOrder(this.page, this.pageSize)
    );
  }

  getAllOrders(): void {
    this.busy = true;
    this.getOrders()
      .then(
        (result: SearchResult) => {
          // Assign the result data to orders
          this.orders = result.data || [];

          // Generate pages array based on the result pages
          this.pages = Array.from(
            { length: result.pages },
            (_, index) => index + 1
          );

          // Get current date in "yyyy-MM-dd" format
          const currentDate = this.getCurrentDate();

          // Sum the totalAmount for orders with a matching orderDate
          const dailySales = this.orders.reduce((sum, order) => {
            const orderDate = this.datePipe.transform(
              order.orderDate,
              "yyyy-MM-dd"
            );
            if (orderDate === currentDate) {
              return sum + order.totalAmount;
            }
            return sum;
          }, 0);

          // Log the daily sales amount
          this.ordersData = dailySales;
          this.callGetStatData();

          // Handle case where no orders were found
          if (this.orders.length === 0) {
            this.toastService.error("No Orders Found");
          }
        },
        (reject) => {
          this.toastService.error("No Orders Found");
        }
      )
      .catch((error) => {
        //this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getAllOrdersbyCompany(): void {
    this.busy = true;
    this.getOrders()
      .then(
        (result: SearchResult) => {
          // Assign the result data to orders
          this.orders = result.data;

          // Generate pages array based on the result pages
          this.pages = Array.from(
            { length: result.pages },
            (_, index) => index + 1
          );

          // Get current date in "yyyy-MM-dd" format
          const currentDate = this.getCurrentDate();

          // Sum the totalAmount for orders with a matching orderDate and companyId
          const dailySales = (this.orders || []).reduce((sum, order) => {
            const orderDate = this.datePipe.transform(
              order.orderDate,
              "yyyy-MM-dd"
            );
            if (
              orderDate === currentDate &&
              order.companyId === this.companyId
            ) {
              return sum + order.totalAmount;
            }
            return sum;
          }, 0);

          // Log the daily sales amount
          this.ordersData = dailySales;
          this.callGetStatData();

          // Handle case where no orders were found
          if (this.orders.length === 0) {
            this.toastService.error("No Orders Found");
          }
        },
        (reject) => {
          this.toastService.error("No Orders Found");
        }
      )
      .catch((error) => {
        //this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  public getStores(): Promise<any> {
    return firstValueFrom(
      this.storeService.getStores(this.page, this.pageSize)
    );
  }

  getAllStores(): void {
    this.busy = true;
    this.getStores()
      .then(
        (result: SearchResult) => {
          // Directly assign the result data to stores
          this.stores = result.data;
          this.storeData = result.rows || 0;
          this.callGetStatData();

          // Generate pages array based on the result pages
          this.pages = Array.from(
            { length: result.pages },
            (_, index) => index + 1
          );

          // Handle case where no stores were found
          if (this.stores.length === 0) {
            this.toastService.error("No Stores Found");
          }
        },
        (reject) => {
          this.toastService.error("No Stores Found");
        }
      )
      .catch((error) => {
        //this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getStoresByCompanyId(companyId: string) {
    this.busy = true;
    return lastValueFrom(
      this.storeService.getStoresByCompanyId(
        companyId,
        this.page,
        this.pageSize
      )
    )
      .then(
        (result) => {
          // Directly assign the result data to stores
          this.stores = result.data;

          // Assign the number of stores to storeData
          this.storeData = result.rows || 0;
          this.callGetStatData();
          // Generate pages array based on the result pages
          this.pages = Array.from(
            { length: result.pages },
            (_, index) => index + 1
          );

          // Handle case where no stores were found
          if (this.stores?.length === 0) {
            this.toastService.error("No Stores Found");
          }
        },
        (reject) => {
          this.toastService.error("No Stores Found");
        }
      )
      .catch((error) => {
        //this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  public getCustomer(): Promise<any> {
    return firstValueFrom(
      this.customerService.getCustomers(this.page, this.pageSize)
    );
  }

  getAllCustomers(): void {
    this.busy = true;
    this.getCustomer()
      .then(
        (result: SearchResult) => {
          // Directly assign the result data to customerData
          this.customerData = result.data;
          this.customerNumber = result.rows || 0;
          this.callGetStatData();

          // Generate pages array based on the result pages
          this.pages = Array.from(
            { length: result.pages },
            (_, index) => index + 1
          );

          // Handle case where no customers were found
          if (this.customerData.length === 0) {
            this.toastService.error("No Customers Found");
          }
        },
        (reject) => {
          this.toastService.error("No Customers Found");
        }
      )
      .catch((error) => {
        //this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getCustomersbyCompany(companyId: string) {
    this.busy = true;
    return firstValueFrom(
      this.customerService.getCustomersbyCompany(
        this.page,
        this.pageSize,
        companyId
      )
    )
      .then(
        (result) => {
          // Directly assign the result data to customerData
          this.customerData = result.data;
          this.customerNumber = result.rows || 0;
          this.callGetStatData();

          // Generate pages array based on the result pages
          this.pages = Array.from(
            { length: result.pages },
            (_, index) => index + 1
          );

          // Handle case where no customers were found
          if (this.customerData.length === 0) {
            this.toastService.error("No Customers Found");
          }
        },
        (reject) => {
          this.toastService.error("No Customers Found");
        }
      )
      .catch((error) => {
        // this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  public getRestaurantTables(): Promise<any> {
    return firstValueFrom(
      this.restaurantTableService.getRestaurantTables(this.page, this.pageSize)
    );
  }

  getAllRestaurantTables() {
    this.busy = true;
    this.getRestaurantTables()
      .then(
        (result: SearchResult) => {
          // Directly assign the result data to restaurantTables
          this.restaurantTables = result.data;
          this.tableNumber = result.rows || 0;
          this.callGetStatData();

          // Generate pages array based on the result pages
          this.pages = Array.from(
            { length: result.pages },
            (_, index) => index + 1
          );

          // Handle case where no restaurant tables were found
          if (this.restaurantTables.length === 0) {
            this.toastService.error("No Restaurant Tables Found");
          }
        },
        (reject) => {
          this.toastService.error("No Restaurant Tables Found");
        }
      )
      .catch((error) => {
        //this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getRestaurantTablesbyCompany(companyId: string) {
    this.busy = true;
    return firstValueFrom(
      this.restaurantTableService.getRestaurantTablesByCompany(
        this.page,
        this.pageSize,
        companyId
      )
    )
      .then(
        (result) => {
          // Directly assign the result data to restaurantTables
          this.restaurantTables = result.data;
          this.tableNumber = result.rows || 0;
          this.callGetStatData();

          // Generate pages array based on the result pages
          this.pages = Array.from(
            { length: result.pages },
            (_, index) => index + 1
          );

          // Handle case where no restaurant tables were found
          if (this.restaurantTables.length === 0) {
            this.toastService.error("No Restaurant Tables Found");
          }
        },
        (reject) => {
          this.toastService.error("No Restaurant Tables Found");
        }
      )
      .catch((error) => {
        //this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getCompaniesByCompanyId(companyId: string) {
    return lastValueFrom(this.viewCompanyService.getCompanyById(companyId))
      .then(
        (result) => {
          this.companies = [];
          this.companies.push(result);
        },
        (reject) => {}
      )
      .catch((error) => {})
      .finally(() => {
        this.busy = false;
      });
  }

  getAllComapnies() {
    return lastValueFrom(
      this.viewCompanyService.getCompanyByPagination(this.page, this.pageSize)
    )
      .then(
        (result) => {
          if (this.companies?.length === 0) {
            this.companies = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.companies = [];
            this.companies = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          }
        },
        (reject) => {}
      )
      .catch((error) => {})
      .finally(() => {
        this.busy = false;
      });
  }

  getStatData() {
    return [
      {
        title: "Sales Per Day",
        total: `${this.ordersData}`,
        // info: [
        //   {
        //     icon: "fa fa-chevron-up fa-fw me-1",
        //     text: "33.3% more than last week",
        //   },
        //   { icon: "far fa-user fa-fw me-1", text: "45.5% new visitors" },
        //   { icon: "far fa-times-circle fa-fw me-1", text: "3.25% bounce rate" },
        // ],
        // chart: {
        //   options: {
        //     chart: { type: "bar", sparkline: { enabled: true }, height: 30 },
        //     colors: [this.appVariables.color.theme],
        //     plotOptions: {
        //       bar: {
        //         horizontal: false,
        //         columnWidth: "65%",
        //         endingShape: "rounded",
        //       },
        //     },
        //     stroke: {},
        //   },
        //   series: [
        //     {
        //       name: "Visitors",
        //       data: [
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //       ],
        //     },
        //   ],
        // },
      },
      {
        title: "STORES",
        total: `${this.storeData}`,
        // info: [
        //   {
        //     icon: "fa fa-chevron-up fa-fw me-1",
        //     text: "20.4% more than last week",
        //   },
        //   { icon: "fa fa-shopping-bag fa-fw me-1", text: "33.5% new orders" },
        //   {
        //     icon: "fa fa-dollar-sign fa-fw me-1",
        //     text: "6.21% conversion rate",
        //   },
        // ],
        // chart: {
        //   options: {
        //     chart: { type: "line", sparkline: { enabled: true }, height: 30 },
        //     colors: [this.appVariables.color.theme],
        //     stroke: { curve: "straight", width: 2 },
        //   },
        //   series: [
        //     {
        //       name: "Visitors",
        //       data: [
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //         this.randomNo(),
        //       ],
        //     },
        //   ],
        // },
      },
      {
        title: "Customers",
        total: `${this.customerNumber}`,
        // info: [
        //   {
        //     icon: "fa fa-chevron-up fa-fw me-1",
        //     text: "59.5% more than last week",
        //   },
        //   { icon: "fab fa-facebook-f fa-fw me-1", text: "45.5% from facebook" },
        //   { icon: "fab fa-youtube fa-fw me-1", text: "15.25% from youtube" },
        // ],
        // chart: {
        //   height: 45,
        //   options: {
        //     chart: { type: "pie", sparkline: { enabled: true }, height: 45 },
        //     colors: [
        //       "rgba(" + this.appVariables.color.themeRgb + ", 1)",
        //       "rgba(" + this.appVariables.color.themeRgb + ", .75)",
        //       "rgba(" + this.appVariables.color.themeRgb + ", .5)",
        //     ],
        //     stroke: { show: false },
        //   },
        //   series: [this.randomNo(), this.randomNo(), this.randomNo()],
        // },
      },
      {
        title: "Tables",
        total: `${this.tableNumber}`,
        // info: [
        //   {
        //     icon: "fa fa-chevron-up fa-fw me-1",
        //     text: "5.3% more than last week",
        //   },
        //   { icon: "far fa-hdd fa-fw me-1", text: "10.5% from total usage" },
        //   { icon: "far fa-hand-point-up fa-fw me-1", text: "2MB per visit" },
        // ],
        // chart: {
        //   options: {
        //     chart: { type: "donut", sparkline: { enabled: true }, height: 45 },
        //     colors: [
        //       "rgba(" + this.appVariables.color.themeRgb + ", .15)",
        //       "rgba(" + this.appVariables.color.themeRgb + ", .35)",
        //       "rgba(" + this.appVariables.color.themeRgb + ", .55)",
        //       "rgba(" + this.appVariables.color.themeRgb + ", .75)",
        //       "rgba(" + this.appVariables.color.themeRgb + ", .95)",
        //     ],
        //     stroke: {
        //       show: false,
        //       curve: "smooth",
        //       lineCap: "butt",
        //       colors: "rgba(" + this.appVariables.color.blackRgb + ", .25)",
        //       width: 2,
        //       dashArray: 0,
        //     },
        //     plotOptions: { pie: { donut: { background: "transparent" } } },
        //   },
        //   series: [
        //     this.randomNo(),
        //     this.randomNo(),
        //     this.randomNo(),
        //     this.randomNo(),
        //     this.randomNo(),
        //   ],
        // },
      },
    ];
  }

  getServerData() {
    return {
      chart: {
        series: [
          {
            name: "MEMORY USAGE",
            data: [
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
            ],
          },
          {
            name: "CPU USAGE",
            data: [
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
            ],
          },
        ],
        options: {
          colors: [
            "rgba(" + this.appVariables.color.inverseRgb + ", .25)",
            this.appVariables.color.theme,
          ],
          xaxis: {
            categories: [
              "Jan",
              "Feb",
              "Mar",
              "Apr",
              "May",
              "Jun",
              "Jul",
              "Aug",
              "Sep",
              "Oct",
              "Nov",
              "Dec",
              "Jan",
              "Feb",
              "Mar",
              "Apr",
              "May",
              "Jun",
              "Jul",
              "Aug",
              "Sep",
              "Oct",
              "Nov",
              "Dec",
            ],
            labels: {
              show: false,
              style: {
                colors: this.appVariables.color.bodyColor,
                fontSize: "12px",
                fontFamily: this.appVariables.font.bodyFontFamily,
                fontWeight: 400,
                cssClass: "apexcharts-xaxis-label",
              },
            },
            axisBorder: {
              show: true,
              color: "rgba(" + this.appVariables.color.bodyColorRgb + ", .25)",
              height: 1,
              width: "100%",
              offsetX: 0,
              offsetY: -1,
            },
            axisTicks: {
              show: true,
              borderType: "solid",
              color: "rgba(" + this.appVariables.color.bodyColorRgb + ", .25)",
              height: 6,
              offsetX: 0,
              offsetY: 0,
            },
          },
          yaxis: {
            labels: {
              style: {
                colors: this.appVariables.color.bodyColor,
                fontSize: "12px",
                fontFamily: this.appVariables.font.bodyFontFamily,
                fontWeight: 400,
                cssClass: "apexcharts-xaxis-label",
              },
            },
          },
          fill: { opacity: 0.65 },
          tooltip: {
            y: {
              formatter: (val: any) => {
                return "$ " + val + " thousands";
              },
            },
            style: {
              fontSize: "12px",
              fontFamily: this.appVariables.font.bodyFontFamily,
            },
          },
          chart: { height: "100%", type: "bar", toolbar: { show: false } },
          plotOptions: {
            bar: {
              horizontal: false,
              columnWidth: "55%",
              endingShape: "rounded",
            },
          },
          dataLabels: { enabled: false },
          grid: {
            show: true,
            borderColor:
              "rgba(" + this.appVariables.color.inverseRgb + ", .15)",
          },
          stroke: { show: false },
          legend: {
            fontFamily: this.appVariables.font.bodyFontFamily,
            labels: { colors: this.appVariables.color.bodyColor },
          },
        },
      },
      stats: [
        {
          name: "DISK USAGE",
          total: "20.04 / 256 GB",
          progress: "20%",
          time: "Last updated 1 min ago",
          info: [
            { title: "DISK C", value: "19.56GB", class: "text-theme" },
            {
              title: "DISK D",
              value: "0.50GB",
              class: "text-theme text-opacity-50",
            },
          ],
          chart: {
            options: {
              chart: {
                type: "donut",
                sparkline: { enabled: true },
                height: 50,
              },
              colors: [
                "rgba(" + this.appVariables.color.themeRgb + ", .15)",
                "rgba(" + this.appVariables.color.themeRgb + ", .35)",
                "rgba(" + this.appVariables.color.themeRgb + ", .55)",
                "rgba(" + this.appVariables.color.themeRgb + ", .75)",
                "rgba(" + this.appVariables.color.themeRgb + ", .95)",
              ],
              stroke: {
                show: false,
                curve: "smooth",
                lineCap: "butt",
                colors: "rgba(" + this.appVariables.color.blackRgb + ", .25)",
                width: 2,
                dashArray: 0,
              },
              plotOptions: { pie: { donut: { background: "transparent" } } },
            },
            series: [
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
            ],
          },
        },
        {
          name: "BANDWIDTH",
          total: "83.76GB / 10TB",
          progress: "10%",
          time: "Last updated 1 min ago",
          info: [
            { title: "HTTP", value: "35.47GB", class: "text-theme" },
            {
              title: "FTP",
              value: "1.25GB",
              class: "text-theme text-opacity-50",
            },
          ],
          chart: {
            options: {
              chart: {
                type: "donut",
                sparkline: { enabled: true },
                height: 50,
              },
              colors: [
                "rgba(" + this.appVariables.color.themeRgb + ", .15)",
                "rgba(" + this.appVariables.color.themeRgb + ", .35)",
                "rgba(" + this.appVariables.color.themeRgb + ", .55)",
                "rgba(" + this.appVariables.color.themeRgb + ", .75)",
                "rgba(" + this.appVariables.color.themeRgb + ", .95)",
              ],
              stroke: {
                show: false,
                curve: "smooth",
                lineCap: "butt",
                colors: "rgba(" + this.appVariables.color.blackRgb + ", .25)",
                width: 2,
                dashArray: 0,
              },
              plotOptions: { pie: { donut: { background: "transparent" } } },
            },
            series: [
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
              this.randomNo(),
            ],
          },
        },
      ],
    };
  }

  getTrafficData() {
    return {
      country: [
        { name: "FRANCE", visits: "13,849", pct: "40.79%", class: "" },
        { name: "SPAIN", visits: "3,216", pct: "9.79%", class: "" },
        {
          name: "MEXICO",
          visits: "1,398",
          pct: "4.26%",
          class: "fw-bold text-theme",
        },
        { name: "UNITED STATES", visits: "1,090", pct: "3.32%", class: "" },
        { name: "BELGIUM", visits: "1,045", pct: "3.18%", class: "" },
      ],
      source: [
        { name: "FEED", percentage: "25.70%", class: "bg-theme bg-opacity-95" },
        {
          name: "ORGANIC",
          percentage: "24.30%",
          class: "bg-theme bg-opacity-75",
        },
        {
          name: "REFERRAL",
          percentage: "23.05%",
          class: "bg-theme bg-opacity-55",
        },
        {
          name: "DIRECT",
          percentage: "14.85%",
          class: "bg-theme bg-opacity-35",
        },
        { name: "EMAIL", percentage: "7.35%", class: "bg-theme bg-opacity-15" },
      ],
      chart: {
        options: {
          chart: { type: "donut", sparkline: { enabled: true }, height: 70 },
          colors: [
            "rgba(" + this.appVariables.color.themeRgb + ", .15)",
            "rgba(" + this.appVariables.color.themeRgb + ", .35)",
            "rgba(" + this.appVariables.color.themeRgb + ", .55)",
            "rgba(" + this.appVariables.color.themeRgb + ", .75)",
            "rgba(" + this.appVariables.color.themeRgb + ", .95)",
          ],
          stroke: {
            show: false,
            curve: "smooth",
            lineCap: "butt",
            colors: "rgba(" + this.appVariables.color.blackRgb + ", .25)",
            width: 2,
            dashArray: 0,
          },
          plotOptions: { pie: { donut: { background: "transparent" } } },
        },
        series: [
          this.randomNo(),
          this.randomNo(),
          this.randomNo(),
          this.randomNo(),
          this.randomNo(),
        ],
      },
    };
  }

  getProductData() {
    return [
      {
        img: "/assets/img/dashboard/product-1.jpeg",
        sku: "SKU90400",
        title: "Huawei Smart Watch",
        price: "$399.00",
        qty: "129",
        revenue: "$51,471",
        profit: "$15,441",
      },
      {
        img: "/assets/img/dashboard/product-2.jpeg",
        sku: "SKU85999",
        title: "Nike Shoes Black Version",
        price: "$99.00",
        qty: "108",
        revenue: "$10,692",
        profit: "$5,346",
      },
      {
        img: "/assets/img/dashboard/product-3.jpeg",
        sku: "SKU20400",
        title: "White Sony PS4",
        price: "$599",
        qty: "72",
        revenue: "$43,128",
        profit: "$4,312",
      },
      {
        img: "/assets/img/dashboard/product-4.jpeg",
        sku: "SKU19299",
        title: "Apple Watch Series 5",
        price: "$1,099",
        qty: "53",
        revenue: "$58,247",
        profit: "$2,912",
      },
      {
        img: "/assets/img/dashboard/product-5.jpeg",
        sku: "SKU19299",
        title: "Black Nikon DSLR",
        price: "1,899",
        qty: "50",
        revenue: "$90,950",
        profit: "$2,848",
      },
    ];
  }

  getActivityLogData() {
    return [
      {
        title: "You have sold an item - $1,299",
        time: "just now",
        badge: "PRODUCT",
        highlight: true,
      },
      {
        title: "Firewall upgrade",
        time: "1 min ago",
        badge: "SERVER",
        highlight: false,
      },
      {
        title: "Push notification v2.0 installation",
        time: "1 mins ago",
        badge: "ANDROID",
        highlight: false,
      },
      {
        title: "New Subscription - 1yr Plan",
        time: "1 min ago",
        badge: "SALES",
        highlight: true,
      },
      {
        title: "2 Unread enquiry",
        time: "2 mins ago",
        badge: "ENQUIRY",
        highlight: false,
      },
      {
        title: "$30,402 received from Paypal",
        time: "2 mins ago",
        badge: "PAYMENT",
        highlight: true,
      },
      {
        title: "3 payment received",
        time: "5 mins ago",
        badge: "PAYMENT",
        highlight: true,
      },
      {
        title: "1 pull request from github",
        time: "5 mins ago",
        badge: "GITHUB",
        highlight: false,
      },
      {
        title: "3 pending invoice to generate",
        time: "5 mins ago",
        badge: "INVOICE",
        highlight: false,
      },
      {
        title: "2 new message from fb messenger",
        time: "7 mins ago",
        badge: "INBOX",
        highlight: false,
      },
    ];
  }

  renderMap() {
    var elm = document.getElementById("trafficMapContainer") as HTMLElement;
    if (elm) {
      elm.innerHTML = '<div id="trafficMap" class="h-100"></div>';

      new jsVectorMap({
        selector: "#trafficMap",
        map: "world",
        zoomButtons: true,
        normalizeFunction: "polynomial",
        hoverOpacity: 0.5,
        hoverColor: false,
        zoomOnScroll: false,
        series: {
          regions: [
            {
              normalizeFunction: "polynomial",
            },
          ],
        },
        focusOn: {
          x: 0.5,
          y: 0.5,
          scale: 1,
        },
        labels: {
          markers: {
            render: (marker: any) => marker.name,
          },
        },
        markers: [
          { name: "Egypt", coords: [26.8206, 30.8025] },
          { name: "Russia", coords: [61.524, 105.3188] },
          { name: "Canada", coords: [56.1304, -106.3468] },
          { name: "Greenland", coords: [71.7069, -42.6043] },
          { name: "Brazil", coords: [-14.235, -51.9253] },
        ],
        markerStyle: {
          initial: {
            fill: this.appVariables.color.theme,
            stroke: "none",
            r: 5,
          },
          hover: {
            fill: this.appVariables.color.theme,
          },
        },
        markerLabelStyle: {
          initial: {
            fontFamily: this.appVariables.font.bodyFontFamily,
            fontSize: "12px",
            fill: "rgba(" + this.appVariables.color.inverseRgb + ", .75)",
          },
        },
        regionStyle: {
          initial: {
            fill: this.appVariables.color.inverse,
            fillOpacity: 0.25,
            stroke: "none",
            strokeWidth: 0.4,
            strokeOpacity: 1,
          },
          hover: {
            fillOpacity: 0.5,
          },
        },
        backgroundColor: "transparent",
      });
    }
  }

  randomNo() {
    return Math.floor(Math.random() * 60) + 30;
  }
}
