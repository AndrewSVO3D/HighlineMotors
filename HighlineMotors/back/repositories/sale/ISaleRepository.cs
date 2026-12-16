using back.models.sale;

namespace back.repositories.sale;

public interface ISaleRepository
{
    Task<List<Sale>> GetAllAsync();
    Task<Sale?> GetBySaleIdAsync(long id);
    Task<List<Sale>> FindAsync(string? vin, long? customerId, DateOnly? from, DateOnly? to);
}