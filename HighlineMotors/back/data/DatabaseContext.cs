using back.models.customer;
using HighlineMotors;
using HighlineMotors.back.vehicle;
using Microsoft.EntityFrameworkCore;

namespace back.data;

public class DatabaseContext : DbContext
{
    // ---------- Tables ----------

    public DbSet<Vehicle> Vehicles { get; set; }
    public DbSet<VehicleHistory> VehicleHistories { get; set; }
    public DbSet<Customer> Customers { get; set; }
    public DbSet<CustomerPhone> CustomerPhones { get; set; }
    
    // ---------- Constructors ----------
    public DatabaseContext() { }

    public DatabaseContext(DbContextOptions<DatabaseContext> options) : base(options) { }   // used by the web API

    // ---------- Connection setup ----------

    protected override void OnConfiguring(DbContextOptionsBuilder options)
    {
        if (options.IsConfigured) return;   // Program.cs already set it up

        string connection = Environment.GetEnvironmentVariable("HIGHLINE_DB") ?? throw new InvalidOperationException("Environment Variable not set");
        options.UseNpgsql(connection).UseSnakeCaseNamingConvention();
    }

    // ---------- Conventions + table mapping ----------

    protected override void ConfigureConventions(ModelConfigurationBuilder config)
    {
        config.Properties<Enum>().HaveConversion<string>();   // toString method for enums
    }

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Vehicle>(v =>
        {
            v.ToTable("vehicle");
            v.HasKey(x => x.Vin);

            v.HasMany(x => x.VehicleHistory)
                .WithOne()
                .HasForeignKey(h => h.Vin);
        });

        model.Entity<VehicleHistory>(h =>
        {
            h.ToTable("vehicle_history");

            h.HasKey(x => new { x.Vin, x.VehicleHistoryId });
            h.Property(x => x.VehicleHistoryId).ValueGeneratedNever();
        });
        
        model.Entity<Customer>(c =>
        {
            c.ToTable("customer");
            c.HasKey(x => x.CustomerId);
        });
        
        model.Entity<Customer>(c =>
        {
            c.ToTable("customer");
            c.HasKey(x => x.CustomerId);

            c.HasMany(x => x.CustomerPhoneNumber)      // one customer -> many phones
                .WithOne()
                .HasForeignKey(p => p.CustomerId);
        });

        model.Entity<CustomerPhone>(p =>
        {
            p.ToTable("customer_phone");
            p.HasKey(x => new { x.CustomerId, x.PhoneNumber }); // two-column key, like vehicle_history
        });
    }
}