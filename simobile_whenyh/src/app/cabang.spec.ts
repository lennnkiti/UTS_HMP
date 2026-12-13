import { TestBed } from '@angular/core/testing';
import { Cabang } from './cabang';

describe('Cabang', () => {
  let service: Cabang;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Cabang);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
