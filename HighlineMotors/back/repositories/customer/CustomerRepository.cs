using back.data;
using back.models.customer;
using Microsoft.EntityFrameworkCore;

namespace back.repositories.customer;

public class CustomerRepository : ICustomerRepository
{
    // ---------- Dependencies ----------

    private readonly DatabaseContext _db; // HTTP connection to Postgres 

    public CustomerRepository(DatabaseContext db)
    {
        _db = db;
    }

    // ---------- Customers: reads (no tracking) ----------

    public async Task<List<Customer>> GetAllAsync() // Get all customers
    {
        return await _db.Customers
            .AsNoTracking().Include(c => c.CustomerPhoneNumber) // Data read only
            .OrderBy(c => c.CustomerId)
            .ToListAsync(); // run SQL
    }

    public async Task<Customer?> GetByCustomerIdAsync(long customerId) // Get one customer, or null if not found
    {
        return await _db.Customers
            .AsNoTracking().Include(c => c.CustomerPhoneNumber) // Data read only
            .FirstOrDefaultAsync(c => c.CustomerId == customerId);
    }

    // search by name, email, phone or id, or fetch a set of ids (used by the front end)
    public async Task<List<Customer>> SearchAsync(string? search, List<long>? ids, int limit)
    {
        IQueryable<Customer> query = _db.Customers.AsNoTracking().Include(c => c.CustomerPhoneNumber);

        if (ids is { Count: > 0 })
            query = query.Where(c => ids.Contains(c.CustomerId));

        if (!string.IsNullOrWhiteSpace(search))
        {
            string text = search.Trim();
            string pattern = $"%{text}%";
            string digits = new string(text.Where(char.IsDigit).ToArray());
            long.TryParse(digits, out long id);
            query = query.Where(c => EF.Functions.ILike(c.FirstName + " " + c.LastName, pattern)
                                     || EF.Functions.ILike(c.Email, pattern)
                                     || c.CustomerPhoneNumber.Any(p => EF.Functions.ILike(p.PhoneNumber, pattern))
                                     || (digits.Length > 0 && c.CustomerId == id));
        }

        return await query.OrderBy(c => c.LastName).ThenBy(c => c.FirstName).ThenBy(c => c.CustomerId)
            .Take(limit)
            .ToListAsync();
    }

    public async Task<bool> CustomerExistsAsync(long customerId) // true if the id is in the DB
    {
        return await _db.Customers.AnyAsync(c => c.CustomerId == customerId);
    }

    public async Task<bool> EmailExistsAsync(string email) // true if a customer already uses this email
    {
        return await _db.Customers.AsNoTracking().AnyAsync(c => c.Email == email);
    }

    public async Task<bool> PhoneNumberExistsAsync(string phoneNumber) // true if any customer already has this number
    {
        return await _db.CustomerPhones.AsNoTracking().AnyAsync(p => p.PhoneNumber == phoneNumber);
    }

    // ---------- Customers: reads (tracked, for updates) ----------

    public async Task<Customer?> GetForUpdateAsync(long customerId) // tracked: EF watches it for changes (used by PATCH)
    {
        return await _db.Customers
            .Include(c => c.CustomerPhoneNumber)
            .FirstOrDefaultAsync(c => c.CustomerId == customerId);
    }

    // ---------- Customers: writes ----------

    public async Task AddAsync(Customer customer)
    {
        _db.Customers.Add(customer); // stages the customer to be added to the DB
        await _db.SaveChangesAsync(); // commit; Postgres fills in customer_id
    }

    public async Task SaveAsync()
    {
        await _db.SaveChangesAsync(); // commit changes to tracked customers (used by PATCH)
    }
}