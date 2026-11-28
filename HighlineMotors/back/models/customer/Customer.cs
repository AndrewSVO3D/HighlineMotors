using System.ComponentModel.DataAnnotations;

namespace back.models.customer;

public class Customer
{
    [Key] public long CustomerId { get; internal set; }
    public string FirstName { get; internal set; } = null!;
    public string LastName { get; internal set;} = null!;
    public string Email { get; internal set;} = null!;
    
    public List<CustomerPhone> CustomerPhoneNumber { get; internal set; } = new();
    
}