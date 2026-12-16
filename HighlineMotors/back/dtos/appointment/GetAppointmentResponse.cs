using back.models.appointment;

namespace back.dtos.appointment;


public record GetAppointmentResponse(
    long AppointmentId,
    AppointmentType AppointmentType,
    long CustomerId,
    DateOnly Date,
    TimeOnly Time,
    string? Note,
    long? SalespersonId,
    string? Route,
    string? Vin,
    string? Issue,
    AppointmentStatus? Status,
    List<long>? ServiceTypeIds);