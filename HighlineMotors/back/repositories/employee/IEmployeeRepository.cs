using back.models.employee;

namespace back.repositories.employee;

public interface IEmployeeRepository
{
    Task<List<Employee>> GetAllAsync();
    Task<Employee?> GetByEmployeeIdAsync(long employeeId);
    Task<Employee?> GetFirebaseUIDAsync(string uid);
    Task<Employee?> GetForUpdateAsync(long employeeId);
    Task<bool> EmailExistsAsync(string email);
    Task AddAsync(Employee employee);
    Task SaveAsync();
}