using back.dtos;
using back.exceptions;
using back.repositories;
using HighlineMotors;
using HighlineMotors.back;
using HighlineMotors.back.vehicle;

namespace back.services;

public class VehicleService : IVehicleService
{
    // ---------- Dependencies ----------

    private readonly IVehicleRepository _repository;

    public VehicleService(IVehicleRepository repository)
    {
        _repository = repository;
    }

    // ---------- Vehicles: reads ----------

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

    // ---------- Vehicles: writes ----------

    public async Task<VehicleResponse> CreateAsync(CreateVehicleRequest request)
    {
        if (await _repository.ExistsAsync(request.Vin))
            throw new ConflictException($"Vehicle {request.Vin} already exists.");
        var director = new VehicleAssemblyDirector(new VehicleBuilder());
        Vehicle vehicle = director.AssembleVehicle(
            request.Vin, request.ModelYear, request.Make, request.Model, request.Trim, request.PaintColor,
            request.Mileage,
            request.Price, request.Mpg, request.Seats, request.VehicleStatus,
            request.Cylinders, request.Torque, request.Horsepower,
            request.Gears, request.BodyType, request.Drivetrain, request.Transmission, request.EngineLayout,
            request.Fuel, request.RoofType);
        await _repository.AddAsync(vehicle);
        return ToResponse(vehicle);
    }

    public async Task<VehicleResponse> UpdateAsync(string vin, UpdateVehicleRequest request)
    {
        Vehicle vehicle = await _repository.GetForUpdateAsync(vin) ??
                          throw new NotFoundException($"Vehicle {vin} not found.");
        if (request.Price is not null) vehicle.Price = request.Price.Value;
        if (request.Mileage is not null) vehicle.Mileage = request.Mileage.Value;
        if (request.VehicleStatus is not null) vehicle.VehicleStatus = request.VehicleStatus.Value;
        if (request.PaintColor is not null) vehicle.PaintColor = request.PaintColor;
        await _repository.SaveAsync();
        return ToResponse(vehicle);
    }

    // ---------- Vehicle history ----------

    public async Task<List<VehicleHistoryResponse>> GetHistoryAsync(string vin)
    {
        if (!await _repository.ExistsAsync(vin))
            throw new NotFoundException($"Vehicle {vin} not found.");

        List<VehicleHistory> history = await _repository.GetHistoryAsync(vin);
        return history.Select(ToHistory).ToList();
    }

    public async Task<VehicleHistoryResponse> AddHistoryAsync(string vin, AddVehicleHistoryRequest request)
    {
        // 1. Load the car WITH its history (tracked), or 404
        Vehicle vehicle = await _repository.GetForUpdateAsync(vin)
                          ?? throw new NotFoundException($"Vehicle {vin} not found.");
        vehicle.Mileage = request.Mileage;
        vehicle.AddServiceHistoryRecord(
            request.ServiceMsg,
            request.DateEntered ?? DateOnly.FromDateTime(DateTime.Today));
        await _repository.SaveAsync();
        return ToHistory(vehicle.VehicleHistory.Last());
    }

    // ---------- Mappers: model -> DTO (private helpers) ----------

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