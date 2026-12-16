using back.dtos.customer;

namespace back.services;

public interface ICustomerService
{
    Task<List<GetCustomerResponse>> GetAllAsync();
    Task<GetCustomerResponse> GetByIdAsync(long customerId);
    Task<List<GetCustomerResponse>> SearchAsync(string? search, List<long>? ids, int limit);
    Task<GetCustomerResponse> CreateAsync(AddCustomerRequest request);
    Task<GetCustomerResponse> UpdateAsync(long customerId, UpdateCustomerRequest request);
}