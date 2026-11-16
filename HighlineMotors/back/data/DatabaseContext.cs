using HighlineMotors;
using HighlineMotors.back.vehicle;
using Microsoft.EntityFrameworkCore;

namespace back.data;

// Naming rule for the whole app: a C# property named in PascalCase maps to the
// snake_case column of the same name (ModelYear -> model_year), via
// UseSnakeCaseNamingConvention. Keep property names identical to the column
// names and no per-column mapping is needed.
public class DatabaseContext : DbContext
{
    public DbSet<Vehicle> Vehicles { get; set; }
    public DbSet<VehicleHistory> VehicleHistories { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder options)
    {
        string connection = Environment.GetEnvironmentVariable("HIGHLINE_DB")
                            ?? throw new InvalidOperationException("Set the HIGHLINE_DB environment variable.");
        options.UseNpgsql(connection).UseSnakeCaseNamingConvention();
    }

    protected override void ConfigureConventions(ModelConfigurationBuilder config)
    {
        config.Properties<Enum>().HaveConversion<string>();   // every enum stored as text
    }

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Vehicle>(v =>
        {
            v.ToTable("vehicle");
            v.HasKey(x => x.Vin);

            // vehicle 1 ---- 0..* vehicle_history, joined on vin
            v.HasMany(x => x.VehicleHistory)
                .WithOne()
                .HasForeignKey(h => h.Vin);
        });

        model.Entity<VehicleHistory>(h =>
        {
            h.ToTable("vehicle_history");

            // weak entity: identified by its car's VIN plus a per-car number
            h.HasKey(x => new { x.Vin, x.VehicleHistoryId });
            h.Property(x => x.VehicleHistoryId).ValueGeneratedNever();
        });
    }
}
