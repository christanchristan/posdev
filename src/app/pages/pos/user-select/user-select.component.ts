import { Component, OnDestroy, OnInit } from '@angular/core';
import { UserService } from '../../users/user/user.service';
import { MessageService } from '../../../service/message.service';
import { ToastService } from '../../../service/toast.service';
import { SearchUser } from '../../../models/user/searchuser.model';
import { lastValueFrom } from 'rxjs';
import { Router } from '@angular/router';
import { AppSettings } from '../../../service/app-settings.service';
import { StorageService } from '../../../service/storage.service';
import { KeyService } from '../../../service/key.service';
import { Company } from '../../../models/company/company.model';
import { StoreService } from '../../store/store.service';
import { ViewCompanyService } from '../../company/view-company/view_company.service';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-user-select',
  templateUrl: './user-select.component.html',
  styleUrls: ['./user-select.component.css']
})
export class UserSelectComponent implements OnInit, OnDestroy {


  users?: SearchUser[];
  busy: boolean = true;
  imageUrl!: string;
  companyId!: string;
  filteredStores: any[] = [];
  companies?: Company[];
  page = 1;
  pageSize = 10;
  pages: number[] = [];
  storedUserType!: string;
  storeId!: string;
  constructor
    (
      private userService: UserService,
      private messageService: MessageService,
      private toastService: ToastService,
      private router: Router,
      private appSettings: AppSettings,
      private authService: AuthService,
      private storageService: StorageService,
      private keyService: KeyService,
      private storeService: StoreService,
      private viewCompanyService: ViewCompanyService,


    ) {

  }

  ngOnInit(): void {
    this.appSettings.appHeaderNone = true;
    this.appSettings.appSidebarNone = true;
    this.appSettings.appContentClass = 'p-1 ps-xl-4 pe-xl-4 pt-xl-3 pb-xl-3';
    this.appSettings.appContentFullHeight = true;
    this.companyId = this.authService.getCompanyId;
    this.storeId = this.authService.getStoreId;

    this.storedUserType = this.storageService.getData(
      this.keyService.USERTYPE_NAME
    );
    this.imageUrl = this.userService.getUserImage();
    this.makeCallBasedOnUserType();
  }
  ngOnDestroy() {
    this.appSettings.appHeaderNone = false;
    this.appSettings.appSidebarNone = false;
    this.appSettings.appContentClass = '';
    this.appSettings.appContentFullHeight = false;
  }

  getUserByStoreId() {
    this.busy = true;
    return lastValueFrom(
      this.userService.getUserByStoreId(this.storeId, 1, 10)
    ).then(
      (result) => {
        if (this.users?.length === 0) {
          this.users = result.data;

        } else {
          this.users = [];
          this.users = result.data;

        }
      }, (reject) => {
        this.toastService.error(this.messageService.serverError);

      }
    ).catch((error) => {
      this.toastService.error(this.messageService.serverError);

    }).finally(() => {

      this.busy = false;
    }
    );
  }

  moveToTable(id: string) {
    this.storageService.setData(this.keyService.WAITORID_KEY, id);
    this.router.navigate(["pos/select-table"]);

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
          this.filteredStores = result.data;
        },
        (error) => {
          this.toastService.error(this.messageService.serverError);
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getAllCompanies() {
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
        (reject) => { }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);

      })
      .finally(() => {
        this.busy = false;
      });
  }


  onCompanyChange(event: any) {
    this.companyId = event.target.value;
    this.storageService.setData(this.keyService.SELECTED_COMPANY_ID, this.companyId);
    this.users = [];
    this.filteredStores = [];
    this.getStoresByCompanyId(this.companyId);

  }

  onStoreChange(event: any) {
    this.storeId = event.target.value;
    this.storageService.setData(this.keyService.SELECTED_STORE_ID, this.storeId);
    this.users = [];
    // if (storeId) {
    this.getUserByStoreId();
    // }
  }

  async makeCallBasedOnUserType() {
    try {

      if (this.storedUserType == "POS Owner") {
        await this.getAllCompanies();
      }

      if (
        this.storedUserType == "Company Admin"
      ) {
        // Get companies by company ID
        await this.getStoresByCompanyId(this.companyId);
        
      }

      if (this.storedUserType == "Company User") {
        this.storeId = this.authService.getStoreId;

        this.getUserByStoreId();

      }

    } catch (error) {
      this.toastService.error(this.messageService.serverError);

    } finally {
      this.busy = false;
    }

  }



}
