using back.dtos;
using back.exceptions;
using back.repositories;
using HighlineMotors;
using HighlineMotors.back.vehicle;

namespace back.services;

public class VehicleService : IVehicleService
{
    private readonly IVehicleRepository _repository;

    public VehicleService(IVehicleRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<VehicleSummaryResponse>> GetAllAsync()
    {
        List<Vehicle> vehicles = await _repository.GetAllAsync();
        return vehicles.Select(ToSummary).ToList();
    }

    public async Task<VehicleResponse> GetByVinAsync(string vin)
    {
        Vehicle vehicle = await _repository.GetByVinAsync(vin)
                          ?? throw new NotFoundException($"Vehicle {vin} not found.");
        return ToResponse(vehicle);
    }

    private static VehicleSummaryResponse ToSummary(Vehicle v) => new(
        v.Vin, v.ModelYear, v.Make, v.Model, v.Trim, v.PaintColor,
        v.Mileage, v.Price, v.BodyType, v.VehicleStatus);

    private static VehicleResponse ToResponse(Vehicle v) => new(
        v.Vin, v.ModelYear, v.Make, v.Model, v.Trim, v.PaintColor,
        v.Mileage, v.Price, v.VehicleStatus,
        v.Cylinders, v.Horsepower, v.Torque, v.Gears, v.Seats, v.Mpg,
        v.BodyType, v.Drivetrain, v.Transmission, v.EngineLayout, v.Fuel, v.RoofType,
        v.VehicleHistory.OrderBy(h => h.VehicleHistoryId).Select(ToHistory).ToList());

    private static VehicleHistoryResponse ToHistory(VehicleHistory h) => new(
        h.VehicleHistoryId, h.Mileage, h.ServiceMsg, h.DateEntered);
}