using back.data;
using back.models.leads;
using Microsoft.EntityFrameworkCore;

namespace back.repositories.deal;

public class DealRepository : IDealRepository
{
    private readonly DatabaseContext _db; // HTTP connection to Postgres 

    public DealRepository(DatabaseContext db)
    {
        _db = db;
    }

    public async Task<List<Deal>> GetAllAsync()
    {
        return await _db.Deals.Include(d=>d.Sale).ThenInclude(s=>s!.Commissions).AsNoTracking().ToListAsync();
    }

    public async Task<Deal?> GetByIdAsync(long dealId)
    {
        return await _db.Deals.Include(d => d.Sale)
            .ThenInclude(s => s!.Commissions)
            .AsNoTracking()
            .FirstOrDefaultAsync(d => d.DealId == dealId);
    }

    public async Task<Deal?> GetForUpdateAsync(long dealId)
    {
        return await _db.Deals
            .Include(d => d.Lead)
            .ThenInclude(l => l.Salesperson)
            .Include(d => d.Vehicle)
            .FirstOrDefaultAsync(d => d.DealId == dealId);
    }

    public async Task AddAsync(Deal deal)
    {
        _db.Deals.Add(deal); // stages the vehicle to be added to the DB
        await _db.SaveChangesAsync(); // database transaction commit / checkout 
    }

    public async Task SaveAsync()
    {
        await _db.SaveChangesAsync();
    }
}