using back.dtos;

namespace back.services;
public interface IVehicleService
{
    // ---------- Vehicles: reads ----------
    Task<List<VehicleSummaryResponse>> GetAllAsync();
    Task<VehicleResponse> GetByVinAsync(string vin);

    // ---------- Vehicles: writes ----------
    Task<VehicleResponse> CreateAsync(CreateVehicleRequest request);
    Task<VehicleResponse> UpdateAsync(string vin, UpdateVehicleRequest request);

    // ---------- Vehicle history ----------
    Task<List<VehicleHistoryResponse>> GetHistoryAsync(string vin);
    Task<VehicleHistoryResponse> AddHistoryAsync(string vin, AddVehicleHistoryRequest request);
}