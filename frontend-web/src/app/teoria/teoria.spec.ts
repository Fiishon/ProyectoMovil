import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeoriasComponent } from './teoria';

describe('Teoria', () => {
  let component: TeoriasComponent;
  let fixture: ComponentFixture<TeoriasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeoriasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeoriasComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
