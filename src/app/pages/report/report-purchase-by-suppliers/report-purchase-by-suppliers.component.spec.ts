import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportPurchaseBySuppliersComponent } from './report-purchase-by-suppliers.component';

describe('ReportPurchaseBySuppliersComponent', () => {
  let component: ReportPurchaseBySuppliersComponent;
  let fixture: ComponentFixture<ReportPurchaseBySuppliersComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ReportPurchaseBySuppliersComponent]
    });
    fixture = TestBed.createComponent(ReportPurchaseBySuppliersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
