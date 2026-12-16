using back.dtos.sale;
using back.exceptions;
using back.models.sale;
using back.repositories.sale;

namespace back.services.sale;

public class SaleService : ISaleService
{
    private readonly ISaleRepository _repository;

    public SaleService(ISaleRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<GetSaleResponse>> GetAllAsync()
    {
        List<Sale> sales = await _repository.GetAllAsync(); // get all of the sales and put them into a list 
        return sales.Select(d => ToResponse(d)).ToList(); // return with ToResponse (data transfer objects (DTOs)) 
    }

    public async Task<List<GetSaleResponse>> FindAsync(string? vin, long? customerId, DateOnly? from, DateOnly? to)
    {
        List<Sale> sales = await _repository.FindAsync(vin, customerId, from, to);
        return sales.Select(d => ToResponse(d)).ToList();
    }

    public async Task<GetSaleResponse> GetByIdAsync(long saleId)
    {
        Sale sale = await _repository.GetBySaleIdAsync(saleId) ??
                    throw new NotFoundException(
                        $"Sale with id {saleId} not found."); // sale object calls the repository method and passes in the SaleID to try to find it
        return ToResponse(sale); // return with the found sale object 
    }

    private static GetSaleResponse ToResponse(Sale sale) =>
        new(sale.SaleId, sale.DealId, sale.SalespersonId, sale.SaleDate, sale.Deal.Vin, sale.Tax);
}