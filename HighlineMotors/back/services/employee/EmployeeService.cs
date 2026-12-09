using back.dtos.employee;
using back.exceptions;
using back.models.employee;
using back.repositories.employee;

namespace back.services.employee;

public class EmployeeService : IEmployeeService
{
    // ---------- Dependencies ----------

    private readonly IEmployeeRepository _repository; // the service only talks to the repository

    public EmployeeService(IEmployeeRepository repository)
    {
        _repository = repository;
    }

    // ---------- Employees: reads ----------

    public async Task<List<GetEmployeeResponse>> GetAllAsync()
    {
        List<Employee> employees = await _repository.GetAllAsync();
        return employees.Select(ToResponse).ToList();
    }

    public async Task<GetEmployeeResponse> GetByIdAsync(long employeeId)
    {
        Employee employee = await _repository.GetByEmployeeIdAsync(employeeId)
                            ?? throw new NotFoundException($"Employee {employeeId} not found."); // -> 404
        return ToResponse(employee);
    }

    public async Task<GetEmployeeResponse?> GetByFirebaseUidAsync(string uid)
    {
        Employee employee = await _repository.GetFirebaseUIDAsync(uid) ??
                            throw new NotFoundException($"Employee {uid} not found.");
        return ToResponse(employee);
    }

    // ---------- Employees: writes ----------

    public async Task<GetEmployeeResponse> CreateAsync(AddEmployeeRequest request)
    {
        if (await _repository.EmailExistsAsync(request.Email))
            throw new ConflictException($"An employee with email {request.Email} already exists."); // -> 409

        // The role decides which class (and so which extra table) we create.
        Employee employee = request.Role switch
        {
            EmployeeRole.MANAGER => new Manager { Department = request.Department },
            EmployeeRole.SALESPERSON => new Salesperson
            {
                CommissionRate = request.CommissionRate,
                SalesTarget = request.SalesTarget
            },
            _ => new Employee()
        };

        employee.FirstName = request.FirstName;
        employee.LastName = request.LastName;
        employee.Email = request.Email;
        employee.EmployeePhoneNumber = (request.PhoneNumbers ?? new())
            .Distinct()
            .Select(n => new EmployeePhone { PhoneNumber = n })
            .ToList();

        await _repository.AddAsync(employee);
        return ToResponse(employee);
    }

    public async Task<GetEmployeeResponse> UpdateAsync(long employeeId, UpdateEmployeeRequest request)
    {
        Employee employee = await _repository.GetForUpdateAsync(employeeId)
                            ?? throw new NotFoundException($"Employee {employeeId} not found."); // -> 404

        if (request.FirstName is not null) employee.FirstName = request.FirstName;
        if (request.LastName is not null) employee.LastName = request.LastName;

        if (request.Email is not null && request.Email != employee.Email)
        {
            if (await _repository.EmailExistsAsync(request.Email))
                throw new ConflictException($"An employee with email {request.Email} already exists."); // -> 409
            employee.Email = request.Email;
        }

        if (request.PhoneNumbers is not null)
        {
            List<string> wanted = request.PhoneNumbers.Distinct().ToList();
            employee.EmployeePhoneNumber.RemoveAll(p => !wanted.Contains(p.PhoneNumber));
            foreach (string number in wanted)
                if (!employee.EmployeePhoneNumber.Any(p => p.PhoneNumber == number))
                    employee.EmployeePhoneNumber.Add(new EmployeePhone { PhoneNumber = number });
        }

        // Role-only fields: only change them if the employee really has that role.
        if (employee is Manager manager && request.Department is not null)
            manager.Department = request.Department;

        if (employee is Salesperson salesperson)
        {
            if (request.CommissionRate is not null) salesperson.CommissionRate = request.CommissionRate;
            if (request.SalesTarget is not null) salesperson.SalesTarget = request.SalesTarget;
        }

        await _repository.SaveAsync();
        return ToResponse(employee);
    }

    // ---------- Mappers: model -> DTO (private helpers) ----------

    private static GetEmployeeResponse ToResponse(Employee e) => new(
        e.EmployeeId,
        e.FirstName,
        e.LastName,
        e.Email,
        e.EmployeePhoneNumber.Select(p => p.PhoneNumber).ToList(),
        e switch
        {
            Manager => EmployeeRole.MANAGER,
            Salesperson => EmployeeRole.SALESPERSON,
            _ => EmployeeRole.EMPLOYEE
        },
        (e as Manager)?.Department,
        (e as Salesperson)?.CommissionRate,
        (e as Salesperson)?.SalesTarget);
}