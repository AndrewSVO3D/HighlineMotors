using System.ComponentModel.DataAnnotations;
using HighlineMotors.VehicleEnums;

namespace back.dtos;

public record UpdateVehicleRequest(
    [property: Range(typeof(decimal), "0", "10000000")] decimal? Price,
    [property: Range(0, int.MaxValue)] int? Mileage,
    VehicleStatus? VehicleStatus,
    [property: MinLength(1)] string? PaintColor);