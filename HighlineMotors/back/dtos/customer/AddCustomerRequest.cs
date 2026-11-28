using System.ComponentModel.DataAnnotations;

namespace back.dtos.customer;

public record AddCustomerRequest(
    [Required, StringLength(50)] string FirstName,
    [Required, StringLength(50)] string LastName,
    [Required, EmailAddress] string Email,
    List<string>? PhoneNumbers
);
