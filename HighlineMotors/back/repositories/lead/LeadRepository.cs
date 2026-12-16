using back.data;
using back.models.leads;
using Microsoft.EntityFrameworkCore;

namespace back.repositories.lead;

public class LeadRepository : ILeadRepository
{
    // ---------- Dependencies ----------

    private readonly DatabaseContext _db; // connection to Postgres

    public LeadRepository(DatabaseContext db)
    {
        _db = db;
    }

    // ---------- Leads: reads (no tracking) ----------

    public async Task<List<Lead>> GetAllAsync() // every lead plus the vehicles the customer is interested in
    {
        return await _db.Leads
            .Include(l => l.CustomerInterest)
            .AsNoTracking()
            .OrderBy(l => l.LeadId)
            .ToListAsync();
    }

    public async Task<List<Lead>> FindAsync(long? customerId, string? vin) // filtered list
    {
        IQueryable<Lead> query = _db.Leads.Include(l => l.CustomerInterest).AsNoTracking();
        if (customerId is not null) query = query.Where(l => l.CustomerId == customerId);
        if (vin is not null) query = query.Where(l => l.CustomerInterest.Any(v => v.Vin == vin));
        return await query.OrderByDescending(l => l.LeadDate).ThenByDescending(l => l.LeadId).ToListAsync();
    }

    public async Task<Lead?> GetByIdAsync(long leadId) // one lead, or null
    {
        return await _db.Leads
            .Include(l => l.CustomerInterest)
            .AsNoTracking()
            .FirstOrDefaultAsync(l => l.LeadId == leadId);
    }
}
