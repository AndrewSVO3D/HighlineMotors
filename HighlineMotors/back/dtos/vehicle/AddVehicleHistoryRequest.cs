using System.ComponentModel.DataAnnotations;

namespace back.dtos;

public record AddVehicleHistoryRequest(
    [Required, MinLength(1)] string ServiceMsg,
    [Range(0, int.MaxValue)] int Mileage,
    DateOnly? DateEntered);