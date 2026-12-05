import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ReportsService } from '../../services/reports.service';
import { ReportarFugaComponent } from './reportar-fuga.component';

describe('ReportarFugaComponent', () => {
  let component: ReportarFugaComponent;
  let fixture: ComponentFixture<ReportarFugaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportarFugaComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportarFugaComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('adjunta la foto al reporte que se env�a a la API', () => {
    const http = TestBed.inject(HttpTestingController);
    const photo = new File(['foto'], 'fuga.png', { type: 'image/png' });
    TestBed.inject(ReportsService).crear({
      address: 'Calle de prueba',
      description: 'Fuga frente al parque',
      severity: 'baja',
      reporterPhone: '4770000000',
      photo,
    }).subscribe();

    const request = http.expectOne('/api/reports');
    expect(request.request.method).toBe('POST');
    expect(request.request.body.get('severity')).toBe('baja');
    expect(request.request.body.get('photo')).toBe(photo);
    request.flush({ id: 1 });
    http.verify();
  });
});
