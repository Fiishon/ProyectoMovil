import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LenguajeComponent } from './lenguaje';

describe('Lenguaje', () => {
  let component: LenguajeComponent;
  let fixture: ComponentFixture<LenguajeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LenguajeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LenguajeComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
