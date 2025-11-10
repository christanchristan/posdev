import {
  Component,
  ViewEncapsulation,
  OnInit,
  ViewChild,
  ChangeDetectorRef,
} from "@angular/core";
import { UserService } from "../users/user/user.service";
import { lastValueFrom } from "rxjs";
import { SearchUser } from "../../models/user/searchuser.model";
import { StorageService } from "../../service/storage.service";
import { KeyService } from "../../service/key.service";
import { MessageService } from "../../service/message.service";
import { ToastService } from "../../service/toast.service";
import { StoreService } from "../store/store.service";
import { ViewCompanyService } from "../company/view-company/view_company.service";
import "lity";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ChangePassword } from "../../models/user/change_user_password.model";
import { ChangePasswords } from "../password/password.service";
import { Router } from "@angular/router";

@Component({
  selector: "profile",
  templateUrl: "./profile.html",
  styleUrls: ["./profile.css"],
  encapsulation: ViewEncapsulation.None,
})
export class ProfilePage implements OnInit {
  user?: SearchUser;
  userId!: string;
  imageUrl!: string;
  imageCompUrl!: string;
  busy: boolean = false;
  searchUserTerm: string = "";
  claims: any;
  companyId!: string;
  imgUrl!: string;
  model!: ChangePassword;

  form = new FormGroup({
    oldPassword: new FormControl("", [Validators.required]),
    newPassword: new FormControl("", [Validators.required]),
    confirmPassword: new FormControl("", [Validators.required]),
  });

  @ViewChild("viewModal") viewModal: any;
  constructor(
    private userService: UserService,
    private storageService: StorageService,
    private keyService: KeyService,
    private messageService: MessageService,
    private toastService: ToastService,
    private storeService: StoreService,
    private viewCompanyService: ViewCompanyService,
    private passwordService: ChangePasswords,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {
    this.imageCompUrl = this.viewCompanyService.getCompanyImage();
  }

  ngOnInit(): void {
    this.busy = true;
    this.imgUrl = this.storeService.getStoreImage();
    this.claims = this.storageService.getData(this.keyService.CLAIMS_KEY);
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    this.imageUrl = this.userService.getUserImage();
    this.companyId = this.storageService.getData(this.keyService.COMPANYID_KEY);
    if (this.userId) {
      this.getUserById(this.userId);
    }
  }

  getUserById(userId: string) {
    return lastValueFrom(this.userService.getUserById(userId))
      .then(
        (result) => {
          this.user = result;
        },
        (reject) => {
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

  save() {
    this.busy = true;
    if (this.form.valid) {
      // Check if new password and confirm password match
      if (
        this.form.get("newPassword")?.value! ===
        this.form.get("confirmPassword")?.value!
      ) {
        // Check if the current password is correct (you may need to implement this logic)
        if (
          this.form.get("newPassword")?.value! !==
          this.form.get("oldPassword")?.value!
        ) {
          // Create a ChangePassword object
          this.model = new ChangePassword();
          this.model.userId = this.userId;
          this.model.oldPassword = this.form.get("oldPassword")?.value!;
          this.model.newPassword = this.form.get("newPassword")?.value!;
          this.model.confirmPassword = this.form.get("confirmPassword")?.value!;

          // Call the service to change the password
          this.passwordService.edit(this.model).subscribe(
            (response) => {
              this.toastService.success("Password changed successfully");
              this.router.navigate(["/dashboard"]);
              this.busy = false;
            },
            (error) => {
              // Handle the error response
              // console.error('Error changing password:', error);
              this.toastService.error(error.message);
              this.busy = false;
            }
          );
        } else {
          // console.error('Current password is incorrect.');
          this.toastService.error("Enter a new password");
          this.busy = false;
        }
      } else {
        // Passwords do not match, handle accordingly (show an error message, for example)
        // console.error('New password and confirm password do not match.');
        this.toastService.error(
          "New password and confirm password do not match."
        );
        this.busy = false;
      }
    } else {
      // Form is invalid, handle accordingly (show an error message, for example)
      // console.error('Form is invalid. Please fill in all the required fields.');
      this.toastService.error(
        "Form is invalid. Please fill in all the required fields."
      );
      this.busy = false;
    }
    this.cdr.detectChanges();
  }
}
