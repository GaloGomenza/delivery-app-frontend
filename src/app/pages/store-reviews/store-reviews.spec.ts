import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StoreReviews } from './store-reviews';

describe('StoreReviews', () => {
  let component: StoreReviews;
  let fixture: ComponentFixture<StoreReviews>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StoreReviews],
    }).compileComponents();

    fixture = TestBed.createComponent(StoreReviews);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
