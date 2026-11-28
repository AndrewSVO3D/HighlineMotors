using HighlineMotors.VehicleEnums;

namespace back.dtos;

public record VehicleHistoryResponse(
    int VehicleHistoryId,
    int Mileage,
    string ServiceMsg,
    DateOnly DateEntered);