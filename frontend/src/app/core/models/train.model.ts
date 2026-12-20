export type TrainStatus = 'Active' | 'Inactive';

export interface TrainResponseDto {
  trainId: number;
  trainName: string;
  source: string;
  destination: string;
  journeyDate: string;
  departureTime: string;
  arrivalTime: string;
  totalSeats: number;
  availableSeats: number;
  fare: number;
  status: TrainStatus;
}

export interface CreateTrainRequestDto {
  trainName: string;
  source: string;
  destination: string;
  journeyDate: string;
  departureTime: string;
  arrivalTime: string;
  totalSeats: number;
  fare: number;
}

export interface UpdateTrainRequestDto extends CreateTrainRequestDto {
  availableSeats: number;
  status: TrainStatus;
}

export interface SeatAvailabilityResponseDto {
  trainId: number;
  trainName: string;
  journeyDate: string;
  totalSeats: number;
  availableSeats: number;
  fare: number;
  status: TrainStatus;
}
