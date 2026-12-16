namespace back.models.appointment;

public class ServiceType
{
    public long ServiceTypeId { get; internal set; }
    public string ServiceName { get; internal set; } = null!;
    public decimal Hours { get; internal set; }
    public List<ServiceAppointment> ServiceAppointments { get; internal set; } = new();
}