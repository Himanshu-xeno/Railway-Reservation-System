using ReservationService.DTOs;

namespace ReservationService.Services;

public interface IReservationService
{
    Task<FareEstimateResponseDto> EstimateFareAsync(FareEstimateRequestDto request);
    Task<BookingResponseDto> BookTicketAsync(int userId, string idempotencyKey, BookTicketRequestDto request);
    Task<BookingResponseDto> GetBookingByIdAsync(int reservationId, int currentUserId, string currentUserRole);
    Task<BookingResponseDto> GetBookingByPnrAsync(string pnr, int currentUserId, string currentUserRole);
    //IEnumerable : collections of multiple items that we can iterate to {Think of it as list pf object}
    Task<IEnumerable<BookingResponseDto>> GetBookingHistoryAsync(int userId);
    //IEnumerable : collections of multiple items that we can iterate to {Think of it as list pf object}
    Task<IEnumerable<BookingResponseDto>> GetAllBookingsAsync();
    Task<CancelReservationResponseDto> CancelBookingAsync(int reservationId, int currentUserId);
}
