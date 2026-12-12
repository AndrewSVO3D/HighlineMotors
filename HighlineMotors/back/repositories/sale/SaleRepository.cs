using back.data;
using back.models.sale;
using HighlineMotors.VehicleEnums;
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
        return await _db.Sales.Include(s => s.Commissions).Include(d => d.Deal)
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Sale?> GetBySaleIdAsync(long id)
    {
        return await _db.Sales.Include(s => s.Commissions).Include(d => d.Deal).AsNoTracking()
            .FirstOrDefaultAsync(s => s.SaleId == id); // a sale that has a commission
    }

    public async Task AddAsync(Sale sale)
    {
        _db.Sales.Add(sale); // add a new sale to the database
        await _db.SaveChangesAsync(); // save in DB 
    }

    public async Task SaveAsync()
    {
        await _db.SaveChangesAsync();
    }
}