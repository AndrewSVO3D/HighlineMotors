using back.dtos.customer;
using back.exceptions;
using back.models.customer;
using back.repositories.customer;

namespace back.services;

public class CustomerService : ICustomerService
{
    // ---------- Dependencies ----------

    private readonly ICustomerRepository _repository; // the service only talks to the repository

    public CustomerService(ICustomerRepository repository)
    {
        _repository = repository;
    }

    // ---------- Customers: reads ----------

    public async Task<List<GetCustomerResponse>> GetAllAsync()
    {
        List<Customer> customers = await _repository.GetAllAsync();
        return customers.Select(ToResponse).ToList(); // model -> DTO
    }

    public async Task<GetCustomerResponse> GetByIdAsync(long customerId)
    {
        Customer customer = await _repository.GetByCustomerIdAsync(customerId)
                            ?? throw new NotFoundException($"Customer {customerId} not found."); // -> 404
        return ToResponse(customer);
    }

    // ---------- Mappers: model -> DTO (private helpers) ----------

    private static GetCustomerResponse ToResponse(Customer c) => new(
        c.CustomerId, c.FirstName, c.LastName, c.Email, c.CustomerPhoneNumber.Select(p => p.PhoneNumber).ToList());
}