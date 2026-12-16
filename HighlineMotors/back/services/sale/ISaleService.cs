using back.dtos.sale;

namespace back.services.sale;

public interface ISaleService
{
    Task<List<GetSaleResponse>> GetAllAsync();
    Task<GetSaleResponse> GetByIdAsync(long saleId);
    Task<List<GetSaleResponse>> FindAsync(string? vin, long? customerId, DateOnly? from, DateOnly? to);
}