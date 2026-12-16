using System.ComponentModel.DataAnnotations;
using back.models.appointment;

namespace back.dtos.appointment;
public record UpdateAppointmentRequest(
    DateOnly? Date,
    TimeOnly? Time,
    [StringLength(500)] string? Note,
    [StringLength(255)] string? Route,
    [StringLength(255)] string? Issue,
    AppointmentStatus? Status);