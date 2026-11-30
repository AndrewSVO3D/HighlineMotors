using back.dtos.employee;

namespace back.services.employee;

public interface IEmployeeService
{
    Task<List<GetEmployeeResponse>> GetAllAsync();
    Task<GetEmployeeResponse> GetByIdAsync(long employeeId);
    Task<GetEmployeeResponse> CreateAsync(AddEmployeeRequest request);
    Task<GetEmployeeResponse> UpdateAsync(long employeeId, UpdateEmployeeRequest request);
}