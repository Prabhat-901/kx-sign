import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReviewSendComponent } from './review-send';

describe('ReviewSend', () => {
  let component: ReviewSendComponent;
  let fixture: ComponentFixture<ReviewSendComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReviewSendComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReviewSendComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
