using HighlineMotors.VehicleEnums;

namespace back.dtos;

public record VehicleSummaryResponse(  
    string Vin,
    int ModelYear,
    string Make,
    string Model,
    string Trim,
    string PaintColor,
    int Mileage,
    decimal Price,
    BodyType BodyType,
    VehicleStatus VehicleStatus);