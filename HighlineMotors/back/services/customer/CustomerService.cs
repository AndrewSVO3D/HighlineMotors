using back.dtos.customer;
using back.exceptions;
using back.models.customer;
using back.repositories.customer;

namespace back.services;

public class CustomerService : ICustomerService
{
    // ---------- Dependencies ----------

    private readonly ICustomerRepository _repository; 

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

    // ---------- Customers: writes ----------

    public async Task<GetCustomerResponse> CreateAsync(AddCustomerRequest request)
    {
        if (await _repository.EmailExistsAsync(request.Email))
            throw new ConflictException($"A customer with email {request.Email} already exists."); // -> 409

        var customer = new Customer
        {
            FirstName = request.FirstName,
            LastName = request.LastName,
            Email = request.Email,
            CustomerPhoneNumber = (request.PhoneNumbers ?? new())
                .Select(n => new CustomerPhone { PhoneNumber = n })
                .ToList()
        };

        await _repository.AddAsync(customer); // EF saves the customer, then the phones with the new id
        return ToResponse(customer);
    }

    public async Task<GetCustomerResponse> UpdateAsync(long customerId, UpdateCustomerRequest request)
    {
        Customer customer = await _repository.GetForUpdateAsync(customerId)
                            ?? throw new NotFoundException($"Customer {customerId} not found."); // -> 404

        if (request.FirstName is not null) customer.FirstName = request.FirstName;
        if (request.LastName is not null) customer.LastName = request.LastName;

        if (request.Email is not null && request.Email != customer.Email)
        {
            if (await _repository.EmailExistsAsync(request.Email))
                throw new ConflictException($"A customer with email {request.Email} already exists."); // -> 409
            customer.Email = request.Email;
        }

        if (request.PhoneNumbers is not null)
        {
            List<string> wanted = request.PhoneNumbers.Distinct().ToList();

            // remove numbers that aren't in the new list
            customer.CustomerPhoneNumber.RemoveAll(p => !wanted.Contains(p.PhoneNumber));

            // add numbers that are new
            foreach (string number in wanted)
                if (!customer.CustomerPhoneNumber.Any(p => p.PhoneNumber == number))
                    customer.CustomerPhoneNumber.Add(new CustomerPhone { PhoneNumber = number });
        }

        await _repository.SaveAsync(); // EF writes only what changed
        return ToResponse(customer);
    }

    // ---------- Mappers: model -> DTO (private helpers) ----------

    public async Task<List<GetCustomerResponse>> SearchAsync(string? search, List<long>? ids, int limit)
    {
        if (limit is < 1 or > 500) throw new ArgumentException("limit must be between 1 and 500");
        List<Customer> customers = await _repository.SearchAsync(search, ids, limit);
        return customers.Select(ToResponse).ToList();
    }

    private static GetCustomerResponse ToResponse(Customer c) => new(
        c.CustomerId, c.FirstName, c.LastName, c.Email, c.CustomerPhoneNumber.Select(p => p.PhoneNumber).ToList());
}