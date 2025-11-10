import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditExtrasComponent } from './edit-extras.component';

describe('EditExtrasComponent', () => {
  let component: EditExtrasComponent;
  let fixture: ComponentFixture<EditExtrasComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EditExtrasComponent]
    });
    fixture = TestBed.createComponent(EditExtrasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
