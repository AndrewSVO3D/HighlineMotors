using back.models.sale;

namespace back.repositories.sale;

public interface ISaleRepository
{
    Task<List<Sale>> GetAllAsync();
    Task<Sale?> GetBySaleIdAsync(long id);
    Task AddAsync(Sale sale);
    Task SaveAsync();
}