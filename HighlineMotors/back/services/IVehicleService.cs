using back.dtos;

namespace back.services;
public interface IVehicleService
{
    Task<List<VehicleSummaryResponse>> GetAllAsync();
    Task<VehicleResponse> GetByVinAsync(string vin);
    Task<VehicleResponse> CreateAsync(CreateVehicleRequest request);
    Task<List<VehicleHistoryResponse>> GetHistoryAsync(string vin);
    Task<VehicleResponse> UpdateAsync(string vin, UpdateVehicleRequest request);
    Task<VehicleHistoryResponse> AddHistoryAsync(string vin, AddVehicleHistoryRequest request);
}