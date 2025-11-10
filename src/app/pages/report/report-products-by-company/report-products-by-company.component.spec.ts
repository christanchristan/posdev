import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportProductsByCompanyComponent } from './report-products-by-company.component';

describe('ReportProductsByCompanyComponent', () => {
  let component: ReportProductsByCompanyComponent;
  let fixture: ComponentFixture<ReportProductsByCompanyComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ReportProductsByCompanyComponent]
    });
    fixture = TestBed.createComponent(ReportProductsByCompanyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
