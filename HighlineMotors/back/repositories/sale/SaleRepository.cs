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

    public async Task<List<Sale>> FindAsync(string? vin, long? customerId, DateOnly? from, DateOnly? to) // filtered list
    {
        IQueryable<Sale> query = _db.Sales.Include(s => s.Commissions).Include(s => s.Deal).AsNoTracking();
        if (vin is not null) query = query.Where(s => s.Deal.Vin == vin);
        if (customerId is not null) query = query.Where(s => s.Deal.Lead.CustomerId == customerId);
        if (from is not null) query = query.Where(s => s.SaleDate >= from);
        if (to is not null) query = query.Where(s => s.SaleDate <= to);
        return await query.OrderByDescending(s => s.SaleDate).ThenByDescending(s => s.SaleId).ToListAsync();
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