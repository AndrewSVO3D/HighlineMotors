using back.dtos;
using HighlineMotors;
using HighlineMotors.back.vehicle;
using HighlineMotors.VehicleEnums;

namespace back.repositories;

public interface IVehicleRepository
{
    // ---------- Vehicles: reads (no tracking) ----------
    Task<List<Vehicle>> GetAllAsync();
    Task<Vehicle?> GetByVinAsync(string vin);
    Task<(List<Vehicle> Items, int Total)> SearchAsync(VehicleStatus? status, string? search, int page, int pageSize);
    Task<Dictionary<VehicleStatus, int>> CountByStatusAsync();
    Task<bool> ExistsAsync(string vin);

    // ---------- Vehicles: loads for updates (tracked) ----------
    Task<Vehicle?> GetForUpdateAsync(string vin);

    // ---------- Vehicles: writes ----------
    Task AddAsync(Vehicle vehicle);
    Task SaveAsync();

    // ---------- Vehicle history ----------
    Task<List<VehicleHistory>> GetHistoryAsync(string vin);
} 