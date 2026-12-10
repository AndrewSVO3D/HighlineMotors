using back.data;
using back.models.sale;
using Microsoft.EntityFrameworkCore;

namespace back.repositories.sale;

public class SaleRepository : ISaleRepository
{
    private readonly DatabaseContext _db;

    public SaleRepository(DatabaseContext db)
    {
        _db = db;
    }

    public async Task<List<Sale>> GetAllAsync()
    {
        return await _db.Sales.Include(s => s.Commissions)
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Sale?> GetBySaleIdAsync(long id)
    {
        return await _db.Sales.Include(s => s.Commissions).AsNoTracking().FirstOrDefaultAsync(s => s.SaleId == id);
    }

    public async Task AddAsync(Sale sale)
    {
        _db.Sales.Add(sale);
        await _db.SaveChangesAsync();
    }

    public async Task SaveAsync()
    {
        await _db.SaveChangesAsync();
    }
}