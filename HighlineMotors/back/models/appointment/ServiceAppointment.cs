using HighlineMotors;

namespace back.models.appointment;

public class ServiceAppointment : Appointment
{
    public Vehicle Vehicle { get; set; } = null!;
    public List<ServiceType> ServiceTypes { get; internal set; } = new();
    public string Vin { get; set; } = null!;
    public string? Issue { get; set; }
    public AppointmentStatus Status { get; set; }
}