using back.dtos;
using HighlineMotors;
using HighlineMotors.back.vehicle;

namespace back.repositories;

public interface IVehicleRepository
{
    Task<List<Vehicle>> GetAllAsync();
    Task<Vehicle?> GetByVinAsync(string vin);
    Task<bool> ExistsAsync(string vin);
    Task AddAsync(Vehicle vehicle);
    Task SaveAsync();
    Task<List<VehicleHistory>> GetHistoryAsync(string vin);
    Task<Vehicle?> GetForUpdateAsync(string vin);
} 