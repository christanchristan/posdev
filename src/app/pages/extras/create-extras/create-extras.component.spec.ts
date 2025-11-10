import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateExtrasComponent } from './create-extras.component';

describe('CreateExtrasComponent', () => {
  let component: CreateExtrasComponent;
  let fixture: ComponentFixture<CreateExtrasComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CreateExtrasComponent]
    });
    fixture = TestBed.createComponent(CreateExtrasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
