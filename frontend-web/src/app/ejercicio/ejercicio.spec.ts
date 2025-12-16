import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EjerciciosComponent } from './ejercicio';

describe('Ejercicio', () => {
  let component: EjerciciosComponent;
  let fixture: ComponentFixture<EjerciciosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EjerciciosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EjerciciosComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
