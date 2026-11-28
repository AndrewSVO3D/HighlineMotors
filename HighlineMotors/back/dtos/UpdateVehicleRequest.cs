using System.ComponentModel.DataAnnotations;
using HighlineMotors.VehicleEnums;

namespace back.dtos;

// Data the client sends to PATCH /api/vehicles/{vin}. null = leave unchanged.
public record UpdateVehicleRequest(
    [Range(typeof(decimal), "0", "10000000")] decimal? Price,
    [Range(0, int.MaxValue)] int? Mileage,
    VehicleStatus? VehicleStatus,
    [MinLength(1)] string? PaintColor);