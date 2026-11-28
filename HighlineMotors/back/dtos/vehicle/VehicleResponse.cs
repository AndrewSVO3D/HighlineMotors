using HighlineMotors.back.vehicle;
using HighlineMotors.VehicleEnums;

namespace back.dtos;

public record VehicleResponse(string Vin,
    int ModelYear,
    string Make,
    string Model,
    string Trim,
    string PaintColor,
    int Mileage,
    decimal Price,
    VehicleStatus VehicleStatus,
    int Cylinders,
    int Horsepower,
    int Torque,
    int Gears,
    int Seats,
    decimal Mpg,
    BodyType BodyType,
    Drivetrain Drivetrain,
    TransmissionType Transmission,
    EngineLayout EngineLayout,
    FuelType Fuel,
    RoofType RoofType,
    List<VehicleHistoryResponse> VehicleHistory);