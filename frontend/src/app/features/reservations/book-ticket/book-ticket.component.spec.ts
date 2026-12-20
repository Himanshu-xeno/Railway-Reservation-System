import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BookTicketComponent } from './book-ticket.component';

describe('BookTicketComponent', () => {
  let fixture: ComponentFixture<BookTicketComponent>;
  let component: BookTicketComponent;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookTicketComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(BookTicketComponent);
    fixture.componentRef.setInput('trainId', '1');
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    httpMock.expectOne('/api/trains/1').flush({
      trainId: 1,
      trainName: 'Rajdhani Express',
      source: 'New Delhi',
      destination: 'Mumbai Central',
      journeyDate: '2026-12-25T00:00:00',
      departureTime: '16:55:00',
      arrivalTime: '08:35:00',
      totalSeats: 300,
      availableSeats: 200,
      fare: 2000,
      status: 'Active'
    });

    httpMock.expectOne('/api/reservations/fare-estimate').flush({
      trainId: 1,
      trainName: 'Rajdhani Express',
      passengerCount: 1,
      farePerPassenger: 2000,
      totalFare: 2000
    });
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('reuses the same Idempotency-Key when retrying the same pending booking', () => {
    component.passengersArray.at(0).setValue({
      passengerName: 'Amit Kumar',
      age: 28,
      gender: 'Male'
    });

    component.confirmBooking();
    const firstReq = httpMock.expectOne('/api/reservations');
    const firstKey = firstReq.request.headers.get('Idempotency-Key');
    expect(firstKey).toBeTruthy();
    firstReq.flush({ statusCode: 500, message: 'Timeout' }, { status: 500, statusText: 'Error' });

    component.confirmBooking();
    const retryReq = httpMock.expectOne('/api/reservations');
    expect(retryReq.request.headers.get('Idempotency-Key')).toBe(firstKey);
    retryReq.flush({
      reservationId: 10,
      pnr: 'PNR2026120010',
      userId: 1,
      trainId: 1,
      journeyDate: '2026-12-25T00:00:00',
      noOfPassengers: 1,
      totalFare: 2000,
      bookingStatus: 'Confirmed',
      bookingDate: '2026-12-20T12:00:00Z',
      passengers: [{ passengerName: 'Amit Kumar', age: 28, gender: 'Male' }]
    });

    httpMock.expectOne('/api/payments/10').flush([]);
  });
});
