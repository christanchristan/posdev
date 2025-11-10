import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportSalesByCustomersComponent } from './report-sales-by-customers.component';

describe('ReportSalesByCustomersComponent', () => {
  let component: ReportSalesByCustomersComponent;
  let fixture: ComponentFixture<ReportSalesByCustomersComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ReportSalesByCustomersComponent]
    });
    fixture = TestBed.createComponent(ReportSalesByCustomersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
