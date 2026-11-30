using System.ComponentModel.DataAnnotations;

namespace back.dtos.employee;
 public record UpdateEmployeeRequest(
    [StringLength(50, MinimumLength = 2)] string? FirstName,
    [StringLength(50, MinimumLength = 2)] string? LastName,
    [EmailAddress] string? Email,
    List<string>? PhoneNumbers,
    [StringLength(50)] string? Department,
    [Range(typeof(decimal), "0", "100")] decimal? CommissionRate,
    [Range(0, int.MaxValue)] int? SalesTarget);