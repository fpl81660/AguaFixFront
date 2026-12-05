import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ListaReportesComponent } from './lista-reportes.component';

describe('ListaReportesComponent', () => {
  let component: ListaReportesComponent;
  let fixture: ComponentFixture<ListaReportesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListaReportesComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ListaReportesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/reports').flush([]);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
