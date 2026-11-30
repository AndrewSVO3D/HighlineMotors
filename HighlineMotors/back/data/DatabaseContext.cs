using back.models.customer;
using back.models.employee;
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
    public DbSet<Employee> Employees { get; set; }
    public DbSet<EmployeePhone> EmployeePhones { get; set; }
    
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
        model.Entity<Employee>(e =>
        {
            e.ToTable("employee");
            e.HasKey(x => x.EmployeeId);
            e.UseTptMappingStrategy();                       // each subtype has its own table

            e.HasMany(x => x.EmployeePhoneNumber)            // one employee -> many phones
                .WithOne()
                .HasForeignKey(p => p.EmployeeId);
        });

        model.Entity<EmployeePhone>(p =>
        {
            p.ToTable("employee_phone");
            p.HasKey(x => new { x.EmployeeId, x.PhoneNumber });
        });

        model.Entity<Manager>(m =>
            m.ToTable("manager", t => t.Property(x => x.EmployeeId).HasColumnName("manager_id")));

        model.Entity<Salesperson>(s =>
            s.ToTable("salesperson", t => t.Property(x => x.EmployeeId).HasColumnName("salesperson_id")));
    }
}