using back.data;
using back.models.employee;
using Microsoft.EntityFrameworkCore;

namespace back.repositories.employee;

public class EmployeeRepository : IEmployeeRepository
{
    // ---------- Dependencies ----------

    private readonly DatabaseContext _db; // connection to Postgres

    public EmployeeRepository(DatabaseContext db)
    {
        _db = db;
    }

    // ---------- Employees: reads (no tracking) ----------

    public async Task<List<Employee>>
        GetAllAsync() // every employee; EF joins manager + salesperson and returns the right type
    {
        return await _db.Employees
            .AsNoTracking()
            .Include(e => e.EmployeePhoneNumber)
            .OrderBy(e => e.EmployeeId)
            .ToListAsync();
    }

    public async Task<Employee?> GetByEmployeeIdAsync(long employeeId) // one employee, or null
    {
        return await _db.Employees
            .AsNoTracking()
            .Include(e => e.EmployeePhoneNumber)
            .FirstOrDefaultAsync(e => e.EmployeeId == employeeId);
    }

    public async Task<Employee?> GetFirebaseUIDAsync(string uid)
    {
        return await _db.Employees.AsNoTracking().FirstOrDefaultAsync(e => e.FirebaseUid == uid);
    }


    public async Task<bool> EmailExistsAsync(string email) // true if an employee already uses this email
    {
        return await _db.Employees.AsNoTracking().AnyAsync(e => e.Email == email);
    }

    // ---------- Employees: reads (tracked, for updates) ----------

    public async Task<Employee?> GetForUpdateAsync(long employeeId) // tracked so SaveAsync sees changes (PATCH)
    {
        return await _db.Employees
            .Include(e => e.EmployeePhoneNumber)
            .FirstOrDefaultAsync(e => e.EmployeeId == employeeId);
    }

    // ---------- Employees: writes ----------

    public async Task AddAsync(Employee employee)
    {
        _db.Employees.Add(employee); // a Manager also gets a manager row, a salesperson gets a row
        await _db.SaveChangesAsync();
    }

    public async Task SaveAsync()
    {
        await _db.SaveChangesAsync();
    }
}