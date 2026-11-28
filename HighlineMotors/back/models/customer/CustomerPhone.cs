namespace back.models.customer;

public class CustomerPhone
{
    public long CustomerId { get; internal set; }                
    public string PhoneNumber { get; internal set; } = null!;  
}