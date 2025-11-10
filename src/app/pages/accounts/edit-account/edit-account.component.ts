import { Component, OnInit } from "@angular/core";
import { KeyService } from "../../../service/key.service";
import { StorageService } from "../../../service/storage.service";
import { ToastService } from "../../../service/toast.service";
import { MessageService } from "../../../service/message.service";
import { lastValueFrom } from "rxjs";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { ListOfAccounts } from "../../../models/accounts/accounts_list.model";
import { AccountsService } from "../accounts.service";
import { Location } from "@angular/common";
import { AccountTypes } from "../../../models/accounts/account-types.model";
import { CreateAccountService } from "../create-account/create_account.service";

@Component({
  selector: "app-edit-account",
  templateUrl: "./edit-account.component.html",
  styleUrls: ["./edit-account.component.css"],
})
export class EditAccountComponent implements OnInit {
  account!: ListOfAccounts;
  [x: string]: any;
  model!: ListOfAccounts;
  userId!: string;
  companyId!: string;
  busy: boolean = true;
  accountTypes?: AccountTypes[];
  pages: number[] = [];
  page: number = 1;
  pageSize: number = 10; 
  selectedAccount!:string;

  
  onAccountChange(event: any) {
    const acccount = event.target.value;
    this.selectedAccount = acccount;
  }
  form = new FormGroup({
    id: new FormControl("", [Validators.required]),
    accountname: new FormControl("", [
      Validators.required,
      Validators.minLength(3),
    ]),
    accountnumber: new FormControl("", [Validators.required]),
    accountType: new FormControl("", [Validators.required]),
    status: new FormControl(true, [Validators.required]),
  });

  constructor(
    private storageService: StorageService,
    private accountService: AccountsService,
    private router: Router,
    private keyService: KeyService,
    private toastService: ToastService,
    private messageService: MessageService,
    private location: Location,
    private apiService: CreateAccountService,
  ) {}

  ngOnInit(): void {
    this.busy = true;
    this.account = this.storageService.getData(this.keyService.Account_KEY);
    this.storageService.deleteData(this.keyService.Account_KEY);
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    this.getAccountTypes();
    this.populateData(this.account);
    this.busy = false;
  }

  getAccountTypes() {
    return lastValueFrom(
      this.apiService.getAccountTypes(this.page, this.pageSize)
    )
      .then(
        (result) => {
          if (this.accountTypes?.length === 0) {
            this.accountTypes = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.accountTypes = [];
            this.accountTypes = result.data;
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

  edit(account: ListOfAccounts) {
    return lastValueFrom(this.accountService.edit(account));
  }

  save() {
    this.busy = true;

    this.model = this.model || {};
    this.model.acname = this.form.get("accountname")!.value!;
    this.model.acnumber = this.form.get("accountnumber")!.value!;
    this.model.actype = this.selectedAccount;
    this.model.status = this.form.get("status")!.value!;
    this.model.id = this.form.get("id")?.value!;
    this.model.companyId = this.account.company.id;
    this.model.userId = this.userId;
    
    this.edit(this.model).then((result) => {
      this.toastService.success("Success");
      this.location.back();
    }, (reject) => {
      this.toastService.error(this.messageService.serverError);
    }).catch((error) => {
      this.toastService.error(this.messageService.serverError);
    }).finally(() => {
      this.busy = false;
    });
  }

  populateData(arg: ListOfAccounts) {
    if (arg) {
      this.form.get("id")!.setValue(arg.id);
      this.form.get("accountname")?.setValue(arg.acname);
      this.form.get("accountnumber")?.setValue(arg.acnumber);
      this.form.get("accountType")?.setValue(arg.actype);
      this.selectedAccount = arg.actype;
      this.form.get("status")?.setValue(arg.status);
    }
  }

  goBack() {
    this.location.back();
  }
}
