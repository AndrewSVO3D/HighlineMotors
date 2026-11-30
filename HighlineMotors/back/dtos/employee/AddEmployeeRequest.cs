using System.ComponentModel.DataAnnotations;
using back.models.employee;

namespace back.dtos.employee;

public record AddEmployeeRequest(
    [Required, StringLength(50)] string FirstName,
    [Required, StringLength(50)] string LastName,
    [Required, EmailAddress] string Email,
    List<string>? PhoneNumbers,
    EmployeeRole Role = EmployeeRole.EMPLOYEE,
    [StringLength(50)] string? Department = null,
    [Range(typeof(decimal), "0", "100")] decimal? CommissionRate = null,
    [Range(0, int.MaxValue)] int? SalesTarget = null);