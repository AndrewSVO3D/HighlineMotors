using back.dtos.customer;

namespace back.services;

public interface ICustomerService
{
    Task<List<GetCustomerResponse>> GetAllAsync();
    Task<GetCustomerResponse> GetByIdAsync(long customerId);
    Task<GetCustomerResponse> CreateAsync(AddCustomerRequest request);
    Task<GetCustomerResponse> UpdateAsync(long customerId, UpdateCustomerRequest request);
}