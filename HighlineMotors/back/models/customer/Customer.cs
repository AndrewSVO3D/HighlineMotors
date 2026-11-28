using System.ComponentModel.DataAnnotations;

namespace back.models.customer;

public class Customer
{
    [Key] public long CustomerId { get; internal set; }
    public string FirstName { get; internal set;}
    public string LastName { get; internal set;}
    public string Email { get; internal set;}
}