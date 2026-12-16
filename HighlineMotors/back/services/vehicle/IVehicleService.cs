using back.dtos;
using HighlineMotors.VehicleEnums;

namespace back.services;
public interface IVehicleService
{
    // ---------- Vehicles: reads ----------
    Task<List<VehicleSummaryResponse>> GetAllAsync();
    Task<VehicleResponse> GetByVinAsync(string vin);
    Task<(List<VehicleSummaryResponse> Items, int Total)> SearchAsync(VehicleStatus? status, string? search, int page, int pageSize);
    Task<Dictionary<string, int>> CountByStatusAsync();

    // ---------- Vehicles: writes ----------
    Task<VehicleResponse> CreateAsync(CreateVehicleRequest request);
    Task<VehicleResponse> UpdateAsync(string vin, UpdateVehicleRequest request);

    // ---------- Vehicle history ----------
    Task<List<VehicleHistoryResponse>> GetHistoryAsync(string vin);
    Task<VehicleHistoryResponse> AddHistoryAsync(string vin, AddVehicleHistoryRequest request);
}