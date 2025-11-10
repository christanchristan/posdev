import { Component } from "@angular/core";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ModifierService } from "../modifier.service";
import { ToastService } from "../../../service/toast.service";
import { MessageService } from "../../../service/message.service";
import { lastValueFrom } from "rxjs";
import { Location } from "@angular/common";
import { Modifier } from "../../../models/modifiers/modifiers.model";

@Component({
  selector: "app-edit-modifier",
  templateUrl: "./edit-modifier.component.html",
  styleUrls: ["./edit-modifier.component.css"],
})
export class EditModifierComponent {
  modifier!: Modifier;
  [x: string]: any;

  model!: Modifier;
  code!: string;
  number!: number;
  userId!: string;
  busy: boolean = true;

  form = new FormGroup({
    name: new FormControl("", [Validators.required, Validators.minLength(3)]),
    companyId: new FormControl("", [Validators.required]),
    userId: new FormControl("", [Validators.required]),
  });

  constructor(
    private storageService: StorageService,
    private keyService: KeyService,
    private modifierService: ModifierService,
    private toastService: ToastService,
    private messageService: MessageService,
    private location: Location
  ) {}

  ngOnInit(): void {
    this.busy = true;
    this.modifier = this.storageService.getData(this.keyService.MODIFIER_KEY);
    this.storageService.deleteData(this.keyService.MODIFIER_KEY);
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    this.populateData(this.modifier);
    this.busy = false;
  }

  edit(modifier: Modifier) {
    return lastValueFrom(this.modifierService.edit(modifier));
  }

  save() {
    this.busy = true;

    this.model = new Modifier();

    this.model.name = this.form.get("name")?.value!;
    this.model.id = this.modifier.id;
    this.model.companyId = this.modifier.creator.id;
    this.model.userId = this.modifier.company.id!;

    this.edit(this.model)
      .then(
        (result) => {
          this.toastService.success("Success");
          this.location.back();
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

  populateData(arg: Modifier) {
    this.form.get("name")?.setValue(arg.name);
  }

  goBack() {
    this.location.back();
  }
}
