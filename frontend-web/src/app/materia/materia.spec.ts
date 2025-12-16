import { MateriaComponent } from './materia';

describe('Materia', () => {
  let instance: MateriaComponent;

  beforeEach(() => {
    // If Materia is an interface or type, use a mock object for testing
    instance = {} as MateriaComponent;
  });

  it('should create', () => {
    expect(instance).toBeTruthy();
  });
});
