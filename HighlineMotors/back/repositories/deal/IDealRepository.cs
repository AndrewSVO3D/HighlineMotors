using back.models.leads;

namespace back.repositories.deal;

public interface IDealRepository
{
    Task<List<Deal>> GetAllAsync();
    Task<Deal?> GetByIdAsync(long dealId);
    Task<List<Deal>> FindAsync(string? vin, long? customerId, DealStatus? status);
    
    Task<Deal?> GetForUpdateAsync(long dealId);
    
    Task AddAsync(Deal deal);
    Task SaveAsync();
    
}