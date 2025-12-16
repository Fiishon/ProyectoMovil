import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubtemasComponent } from './subtema';

describe('Subtema', () => {
  let component: SubtemasComponent;
  let fixture: ComponentFixture<SubtemasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubtemasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubtemasComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
