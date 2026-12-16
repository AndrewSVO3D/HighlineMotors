using System.ComponentModel.DataAnnotations;
using back.models.appointment;

namespace back.dtos.appointment;

public record AddAppointmentRequest(
    [Required] AppointmentType? Type,
    long CustomerId,
    DateOnly Date,
    TimeOnly Time,
    [StringLength(500)] string? Note,
    long? SalespersonId,
    [StringLength(255)] string? Route,
    [StringLength(17, MinimumLength = 17)] string? Vin,
    string? Issue,
    List<long>? ServiceTypeIds)
{
}