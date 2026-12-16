using back.dtos.deal;
using back.exceptions;
using back.models.leads;
using back.repositories.deal;

namespace back.services.deal;

public class DealService : IDealService
{
    private readonly IDealRepository _repository;

    public DealService(IDealRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<GetDealResponse>> GetAllAsync()
    {
        List<Deal> deals = await _repository.GetAllAsync();
        return deals.Select(d => ToResponse(d)).ToList();
    }

    public async Task<List<GetDealResponse>> FindAsync(string? vin, long? customerId, DealStatus? status)
    {
        List<Deal> deals = await _repository.FindAsync(vin, customerId, status);
        return deals.Select(d => ToResponse(d)).ToList();
    }

    public async Task<GetDealResponse> GetByIdAsync(long dealId)
    {
        Deal deal = await _repository.GetByIdAsync(dealId) ?? throw new NotFoundException($"Deal {dealId} not found.");
        return ToResponse(deal);
    }

    public async Task<GetDealResponse> CloseAsync(long dealId)
    {
        Deal deal = await _repository.GetForUpdateAsync(dealId)
                    ?? throw new NotFoundException($"Deal {dealId} not found.");
        if (deal.Status != DealStatus.PENDING)
        {
            throw new ConflictException($"Status must be pending. Current status: {deal.Status}");
        }

        deal.Attach(new LeadClosedObserver());
        deal.Attach(new CommissionObserver());
        deal.Attach(new VehicleSoldObserver());
        deal.Close();
        await _repository.SaveAsync();
        return ToResponse(deal);
    }

    private static GetDealResponse ToResponse(Deal deal) => new(
        deal.DealId,
        deal.LeadId,
        deal.Vin,
        deal.DealPrice,
        deal.Status,
        deal.TradeVin,
        deal.TradeInValue,
        deal.Sale?.SaleId,
        deal.Sale?.SaleDate,
        deal.Sale?.Tax,
        deal.Sale?.Commissions.FirstOrDefault()?.Amount);
}