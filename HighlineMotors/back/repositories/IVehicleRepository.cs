using HighlineMotors;

namespace back.repositories;

 public interface IVehicleRepository
{
    Task<List<Vehicle>> GetAllAsync();
    Task<Vehicle?> GetByVinAsync(string vin);    
}