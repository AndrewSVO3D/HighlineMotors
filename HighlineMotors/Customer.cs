using System.ComponentModel.DataAnnotations;

namespace HighlineMotors;

public class Customer
{
    [Key] public long customerId { get; internal set; }
   public string firstName { get; }
   public  string lastName { get; }
   public  string email { get; }
   public  string password { get; }
    
}