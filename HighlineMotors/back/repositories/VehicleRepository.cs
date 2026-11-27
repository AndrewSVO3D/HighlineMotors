using back.data;
using HighlineMotors;
using Microsoft.EntityFrameworkCore;

namespace back.repositories;

public class VehicleRepository : IVehicleRepository
{
    private readonly DatabaseContext _db;

    public VehicleRepository(DatabaseContext db)
    {
        _db = db;
    }

    public async Task<List<Vehicle>> GetAllAsync()
    {
        return await _db.Vehicles
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Vehicle?> GetByVinAsync(string vin)
    {
        return await _db.Vehicles
            .Include(v => v.VehicleHistory)
            .AsNoTracking()
            .FirstOrDefaultAsync(v => v.Vin == vin);
    }
}