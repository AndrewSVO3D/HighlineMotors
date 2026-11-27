namespace back.dtos;

public interface IVehicleService
{
    Task<List<VehicleSummaryResponse>> GetAllAsync();
    Task<VehicleResponse> GetByVinAsync(string vin);
}