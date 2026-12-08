using System.ComponentModel.DataAnnotations;
using back.models.customer;
using back.models.employee;
using HighlineMotors;

namespace back.models.leads;

public class Lead
{
    [Key] public long LeadId { get; internal set; }
    public Customer Customer { get; internal set; } = null!;
    public long CustomerId { get; internal set; }
    public Salesperson Salesperson { get; internal set; } = null!;
    public long SalespersonId { get; internal set; }
    public DateOnly LeadDate { get; internal set; }
    public LeadStatus LeadStatus { get; set; }
    public List<Vehicle> CustomerInterest { get; internal set; } = new();
}