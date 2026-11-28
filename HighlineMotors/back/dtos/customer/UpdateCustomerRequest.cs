using System.ComponentModel.DataAnnotations;

namespace back.dtos.customer;

public record UpdateCustomerRequest(
    [StringLength(50,MinimumLength = 2)] string? FirstName,
    [StringLength(50,MinimumLength = 2)] string? LastName,
    [StringLength(50,MinimumLength = 2)] string? Email,
    List<string>? PhoneNumbers)
{
}