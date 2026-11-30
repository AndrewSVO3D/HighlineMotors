
namespace back.dtos.customer;

public record GetCustomerResponse(
    long customerId,
    string firstName,
    string lastName,
    string email,
    List<string>phoneNumbers)
{ }