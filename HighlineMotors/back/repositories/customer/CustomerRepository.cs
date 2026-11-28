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
            .AsNoTracking().Include(c=>c.CustomerPhoneNumber) // Data read only
            .OrderBy(c => c.CustomerId)
            .ToListAsync(); // run SQL
    }

    public async Task<Customer?> GetByCustomerIdAsync(long customerId) // Get one customer, or null if not found
    {
        return await _db.Customers
            .AsNoTracking().Include(c => c.CustomerPhoneNumber) // Data read only
            .FirstOrDefaultAsync(c => c.CustomerId == customerId);
    }

    public async Task<bool> CustomerExistsAsync(long customerId) // true if the id is in the DB
    {
        return await _db.Customers.AnyAsync(c => c.CustomerId == customerId);
    }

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