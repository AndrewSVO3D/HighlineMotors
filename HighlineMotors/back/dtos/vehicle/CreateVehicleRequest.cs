using System.ComponentModel.DataAnnotations;
using HighlineMotors.VehicleEnums;

namespace back.dtos;

// Data the client sends to POST /api/vehicles
public record CreateVehicleRequest(
    [Required, StringLength(17, MinimumLength = 17)] string Vin,
    [Range(1900, 2100)] int ModelYear,
    [Required] string Make,
    [Required] string Model,
    [Required] string Trim,
    [Required] string PaintColor,
    [Range(0, int.MaxValue)] int Mileage,
    [Range(typeof(decimal), "0", "10000000")] decimal Price,
    VehicleStatus VehicleStatus,
    [Range(0, 16)] int Cylinders,
    [Range(0, 2000)] int Horsepower,
    [Range(0, 2000)] int Torque,
    [Range(0, 12)] int Gears,
    [Range(1, 15)] int Seats,
    [Range(typeof(decimal), "0", "200")] decimal Mpg,
    BodyType BodyType,
    Drivetrain Drivetrain,
    TransmissionType Transmission,
    EngineLayout EngineLayout,
    FuelType Fuel,
    RoofType RoofType);