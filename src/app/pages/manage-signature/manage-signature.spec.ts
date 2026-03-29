import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageSignatureComponent } from './manage-signature';

describe('ManageSignature', () => {
  let component: ManageSignatureComponent;
  let fixture: ComponentFixture<ManageSignatureComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageSignatureComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageSignatureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
