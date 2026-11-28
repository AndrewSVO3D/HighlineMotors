using System.ComponentModel.DataAnnotations;
using HighlineMotors.VehicleEnums;

namespace back.dtos;

public record CreateVehicleRequest(
    [property: Required, StringLength(17, MinimumLength = 17)] string Vin,
    [property: Range(1900, 2100)] int ModelYear,
    [property: Required] string Make,
    [property: Required] string Model,
    [property: Required] string Trim,
    [property: Required] string PaintColor,
    [property: Range(0, int.MaxValue)] int Mileage,
    [property: Range(typeof(decimal), "0", "10000000")] decimal Price,
    VehicleStatus VehicleStatus,
    [property: Range(0, 16)] int Cylinders,
    [property: Range(0, 5000)] int Horsepower,
    [property: Range(0, 3000)] int Torque,
    [property: Range(0, 10)] int Gears,
    [property: Range(1, 10)] int Seats,
    [property: Range(typeof(decimal), "0", "200")] decimal Mpg,
    BodyType BodyType,
    Drivetrain Drivetrain,
    TransmissionType Transmission,
    EngineLayout EngineLayout,
    FuelType Fuel,
    RoofType RoofType);