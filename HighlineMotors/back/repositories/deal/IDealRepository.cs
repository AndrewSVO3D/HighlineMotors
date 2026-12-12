using back.models.leads;

namespace back.repositories.deal;

public interface IDealRepository
{
    Task<List<Deal>> GetAllAsync();
    Task<Deal?> GetByIdAsync(long dealId);
    
    Task<Deal?> GetForUpdateAsync(long dealId);
    
    Task AddAsync(Deal deal);
    Task SaveAsync();
    
}