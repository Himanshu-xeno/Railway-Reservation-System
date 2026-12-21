import { TrainResponseDto } from '../models';

/**
 * Returns true when a train's scheduled departure date (and time if today) has already passed.
 */
export function isTrainExpired(train: Pick<TrainResponseDto, 'journeyDate' | 'departureTime'>): boolean {
  if (!train.journeyDate) {
    return false;
  }

  const datePart = train.journeyDate.split('T')[0];
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  if (datePart < todayStr) {
    return true;
  }

  if (datePart === todayStr && train.departureTime) {
    const [hours, minutes] = train.departureTime.split(':').map((n) => parseInt(n, 10));
    if (!Number.isNaN(hours) && !Number.isNaN(minutes)) {
      const departure = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        hours,
        minutes,
        0
      );
      return departure.getTime() < now.getTime();
    }
  }

  return false;
}

/**
 * A train is only bookable/active if its manual status is 'Active' AND it has not expired.
 */
export function isTrainEffectivelyActive(train: TrainResponseDto): boolean {
  return train.status === 'Active' && !isTrainExpired(train);
}

/**
 * Effective display status for UI badges.
 */
export function getEffectiveTrainStatus(train: TrainResponseDto): 'Active' | 'Inactive' | 'Expired' {
  if (isTrainExpired(train)) {
    return 'Expired';
  }
  return train.status;
}
