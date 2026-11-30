namespace Tamreed2.Contracts.Bookings;

public sealed record BookingResponse(
    Guid Id,
    Guid CustomerId,
    Guid ServiceId,
    DateTimeOffset ScheduledAtUtc,
    string City,
    string District,
    string Street,
    string PhoneNumber,
    string BuildingNumber,
    string? ApartmentNumber,
    string? Notes,
    string Status,
    DateTimeOffset CreatedAtUtc
);
