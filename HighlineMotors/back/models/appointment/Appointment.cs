using back.models.customer;

namespace back.models.appointment;

public abstract class Appointment
{
   public long AppointmentId { get; internal set; }
   public long CustomerId { get; internal set; }
   public DateOnly Date { get;  set; }
   public TimeOnly Time { get;  set; }
   public string? Note { get;  set; }
   public Customer Customer { get; internal set; } = null!;
}