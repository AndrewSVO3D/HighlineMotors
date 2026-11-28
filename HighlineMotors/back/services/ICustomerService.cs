using back.dtos.customer;

namespace back.services;

public interface ICustomerService
{
    Task<List<GetCustomerResponse>> GetAllAsync();
    Task<GetCustomerResponse> GetByIdAsync(long customerId);
}