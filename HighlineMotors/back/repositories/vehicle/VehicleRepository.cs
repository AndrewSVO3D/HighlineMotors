using back.data;
using HighlineMotors;
using HighlineMotors.back.vehicle;
using HighlineMotors.VehicleEnums;
using Microsoft.EntityFrameworkCore;

namespace back.repositories;

public class VehicleRepository : IVehicleRepository
{

    private readonly DatabaseContext _db; // HTTP connection to Postgres 

    public VehicleRepository(DatabaseContext db)
    {
        _db = db;
    }
    
    public async Task<List<Vehicle>> GetAllAsync() // Get all vehicles  
    {
        return await _db.Vehicles // 
            .Include(v => v.VehicleModel) // Include the shared model specs
            .AsNoTracking() // Data read only
            .ToListAsync();
    }

    public async Task<Vehicle?> GetByVinAsync(string vin) // Get a specific vehicle by vin
    {
        return await _db.Vehicles
            .Include(v => v.VehicleHistory) // Include vehicle history with vehicle
            .Include(v => v.VehicleModel) // Include the shared model specs
            .AsNoTracking() // Data read only
            .FirstOrDefaultAsync(v => v.Vin == vin); // Check if the first result that is queried from the database 
    }

    // filtered + paged list for the front end (status tabs, search box, pages)
    public async Task<(List<Vehicle> Items, int Total)> SearchAsync(VehicleStatus? status, string? search, int page, int pageSize)
    {
        IQueryable<Vehicle> query = _db.Vehicles.Include(v => v.VehicleModel).AsNoTracking();

        if (status is not null)
            query = query.Where(v => v.VehicleStatus == status.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            string pattern = $"%{search.Trim()}%";
            query = query.Where(v => EF.Functions.ILike(v.Vin, pattern)
                                     || EF.Functions.ILike(v.Make, pattern)
                                     || EF.Functions.ILike(v.Model, pattern)
                                     || EF.Functions.ILike(v.Trim, pattern)
                                     || EF.Functions.ILike(v.Make + " " + v.Model, pattern));
        }

        int total = await query.CountAsync(); // how many match before paging
        List<Vehicle> items = await query
            .OrderByDescending(v => v.ModelYear).ThenBy(v => v.Make).ThenBy(v => v.Model).ThenBy(v => v.Vin)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();
        return (items, total);
    }

    public async Task<Dictionary<VehicleStatus, int>> CountByStatusAsync() // e.g. AVAILABLE -> 5518
    {
        return await _db.Vehicles
            .GroupBy(v => v.VehicleStatus)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Status, x => x.Count);
    }

    public async Task<bool> ExistsAsync(string vin) // method to check to see if vin exists in DB
    {
        return await _db.Vehicles.AnyAsync(v => v.Vin == vin); // boolean value to check if vehicle exists in database 
    }

    // ---------- Vehicles: loads for updates (tracked) ----------

    public async Task<Vehicle?> GetForUpdateAsync(string vin)
    {
        return await _db.Vehicles
            .Include(v => v.VehicleHistory) // Include vehicle history 
            .Include(v => v.VehicleModel) // Include the shared model specs
            .FirstOrDefaultAsync(v => v.Vin == vin); // must be matching vehicle
    }

    // ---------- Vehicles: writes ----------

    public async Task AddAsync(Vehicle vehicle)
    {
        // vehicle -> model_trim -> vehicle_model: the parent rows must exist before the car
        await using var transaction = await _db.Database.BeginTransactionAsync(); // all three inserts or none

        // 1. vehicle_model: reuse the existing specs row, or add the new one
        VehicleModel? existingModel = await _db.VehicleModels.FindAsync(vehicle.ModelYear, vehicle.Make, vehicle.Model);
        if (existingModel is not null)
        {
            vehicle.VehicleModel = existingModel; // existing specs win over the request
        }
        else
        {
            _db.VehicleModels.Add(vehicle.VehicleModel);
            await _db.SaveChangesAsync();
        }

        // 2. model_trim: add the trim if this is the first car with it
        ModelTrim? existingTrim = await _db.ModelTrims.FindAsync(vehicle.ModelYear, vehicle.Make, vehicle.Model, vehicle.Trim);
        if (existingTrim is null)
        {
            _db.ModelTrims.Add(new ModelTrim
            {
                ModelYear = vehicle.ModelYear, Make = vehicle.Make, Model = vehicle.Model, Trim = vehicle.Trim
            });
            await _db.SaveChangesAsync();
        }

        // 3. vehicle: now the foreign keys are satisfied
        _db.Vehicles.Add(vehicle); // stages the vehicle to be added to the DB
        await _db.SaveChangesAsync(); // database transaction commit / checkout 
        await transaction.CommitAsync();
    }

    public async Task SaveAsync()
    {
        await _db.SaveChangesAsync();
    }

    // ---------- Vehicle history ----------

    public async Task<List<VehicleHistory>> GetHistoryAsync(string vin)
    {
        return await _db.VehicleHistories
            .Where(h => h.Vin == vin) // check where vin is equal to passed in VIN 
            .OrderBy(h => h.VehicleHistoryId) // put vehicle service records in order           
            .AsNoTracking() // Data read only
            .ToListAsync(); // run SQL
    }
}