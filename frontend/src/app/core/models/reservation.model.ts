export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Failed';
export type Gender = 'Male' | 'Female' | 'Other';

export interface PassengerDto {
  passengerName: string;
  age: number;
  gender: Gender;
}

export interface FareEstimateRequestDto {
  trainId: number;
  passengerCount: number;
}

export interface FareEstimateResponseDto {
  trainId: number;
  trainName: string;
  passengerCount: number;
  farePerPassenger: number;
  totalFare: number;
}

export interface BookTicketRequestDto {
  trainId: number;
  passengers: PassengerDto[];
}

export interface BookingResponseDto {
  reservationId: number;
  pnr: string;
  userId: number;
  trainId: number;
  journeyDate: string;
  noOfPassengers: number;
  totalFare: number;
  bookingStatus: BookingStatus;
  bookingDate: string;
  passengers: PassengerDto[];
}

export interface CancelReservationResponseDto {
  message: string;
  pnr: string;
  status: BookingStatus;
  refundAmount: number;
}
