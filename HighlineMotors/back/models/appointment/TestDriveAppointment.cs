using back.models.employee;

namespace back.models.appointment;

public class TestDriveAppointment : Appointment
{
    public Salesperson Salesperson { get; set; } = null!;
    public long SalespersonId { get; set; }
    public string? Route{get; set;}
}