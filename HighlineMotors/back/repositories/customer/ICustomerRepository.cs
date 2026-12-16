using back.models.customer;
using HighlineMotors;

namespace back.repositories.customer;

public interface ICustomerRepository
{
    Task<List<Customer>> GetAllAsync();
    Task<Customer?> GetByCustomerIdAsync(long customerId);
    Task<List<Customer>> SearchAsync(string? search, List<long>? ids, int limit);
    Task<bool> CustomerExistsAsync(long customerId);
    Task AddAsync(Customer customer);
    Task SaveAsync();
    Task<bool> EmailExistsAsync(string email);
    Task<bool> PhoneNumberExistsAsync(string phoneNumber);
    Task<Customer?> GetForUpdateAsync(long customerId);
}