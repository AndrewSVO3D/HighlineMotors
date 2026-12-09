using System.ComponentModel.DataAnnotations;

namespace back.models.employee;

public class Employee
{
    [Key] public long EmployeeId { get; internal set; }
    public string FirstName { get; internal set; } = null!;
    public string LastName { get; internal set; } = null!;
    public string Email { get; internal set; } = null!;
    public string? FirebaseUid { get; internal set; }
    public List<EmployeePhone> EmployeePhoneNumber { get; internal set; } = new();
}