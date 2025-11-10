import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportCustomersComponent } from './report-customers.component';

describe('ReportCustomersComponent', () => {
  let component: ReportCustomersComponent;
  let fixture: ComponentFixture<ReportCustomersComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ReportCustomersComponent]
    });
    fixture = TestBed.createComponent(ReportCustomersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
