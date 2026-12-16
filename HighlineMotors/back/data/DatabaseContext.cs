using back.models.appointment;
using back.models.customer;
using back.models.employee;
using back.models.leads;
using back.models.sale;
using HighlineMotors;
using HighlineMotors.back.vehicle;
using Microsoft.EntityFrameworkCore;

namespace back.data;

/// <summary>
/// The DatabaseContext class is the connection from C# to the PostgreSQL database.
/// This class contains the mapping for each C# object to corresponding database table. 
/// </summary>

public class DatabaseContext : DbContext
{
    // ---------- Tables ----------

    public DbSet<Vehicle> Vehicles { get; set; }
    public DbSet<VehicleModel> VehicleModels { get; set; }
    public DbSet<ModelTrim> ModelTrims { get; set; }
    public DbSet<VehicleHistory> VehicleHistories { get; set; }
    public DbSet<Customer> Customers { get; set; }
    public DbSet<CustomerPhone> CustomerPhones { get; set; }
    public DbSet<Employee> Employees { get; set; }
    public DbSet<EmployeePhone> EmployeePhones { get; set; }
    public DbSet<Lead> Leads { get; set; }
    public DbSet<Deal> Deals { get; set; }
    public DbSet<Sale> Sales { get; set; }
    public DbSet<Commission> Commissions { get; set; }
    public DbSet<Appointment> Appointments { get; set; }
    public DbSet<ServiceType> ServiceTypes { get; set; }

    // ---------- Constructors ----------

    public DatabaseContext() { }

    public DatabaseContext(DbContextOptions<DatabaseContext> options) : base(options) { }   // used by the web API

    // ---------- Connection setup ----------

    protected override void OnConfiguring(DbContextOptionsBuilder options)
    {
        if (options.IsConfigured) return;   

        string connection = Environment.GetEnvironmentVariable("HIGHLINE_DB") ??
                            throw new InvalidOperationException("Environment Variable not set");
        options.UseNpgsql(connection).UseSnakeCaseNamingConvention();
    }

    protected override void ConfigureConventions(ModelConfigurationBuilder config)
    {
        config.Properties<Enum>().HaveConversion<string>();   // toString method for enums
    }

    protected override void OnModelCreating(ModelBuilder model)
    {
        // ---------- Vehicles ----------

        model.Entity<Vehicle>(v =>
        {
            v.ToTable("vehicle");
            v.HasKey(x => x.Vin);

            v.HasMany(x => x.VehicleHistory)
                .WithOne()
                .HasForeignKey(h => h.Vin);

            v.HasOne(x => x.VehicleModel)   // many vehicles -> one vehicle_model row
                .WithMany()
                .HasForeignKey(x => new { x.ModelYear, x.Make, x.Model });
        });

        model.Entity<VehicleModel>(m =>
        {
            m.ToTable("vehicle_model");
            m.HasKey(x => new { x.ModelYear, x.Make, x.Model });   // three-column key
        });

        model.Entity<ModelTrim>(t =>
        {
            t.ToTable("model_trim");
            t.HasKey(x => new { x.ModelYear, x.Make, x.Model, x.Trim });   // four-column key
        });

        model.Entity<VehicleHistory>(h =>
        {
            h.ToTable("vehicle_history");
            h.HasKey(x => new { x.Vin, x.VehicleHistoryId });
            h.Property(x => x.VehicleHistoryId).ValueGeneratedNever();
        });

        // ---------- Customers ----------

        model.Entity<Customer>(c =>
        {
            c.ToTable("customer");
            c.HasKey(x => x.CustomerId);

            c.HasMany(x => x.CustomerPhoneNumber)   // one customer -> many phones
                .WithOne()
                .HasForeignKey(p => p.CustomerId);
        });

        model.Entity<CustomerPhone>(p =>
        {
            p.ToTable("customer_phone");
            p.HasKey(x => new { x.CustomerId, x.PhoneNumber });   // two-column key, like vehicle_history
        });

        // ---------- Employees ----------

        model.Entity<Employee>(e =>
        {
            e.ToTable("employee");
            e.HasKey(x => x.EmployeeId);
            e.UseTptMappingStrategy();   // each subtype has its own table

            e.HasMany(x => x.EmployeePhoneNumber)   // one employee -> many phones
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

        // ---------- Leads + Deals ----------

        model.Entity<Lead>(l =>
        {
            l.ToTable("lead");
            l.HasKey(x => x.LeadId);
            l.HasOne(x => x.Customer).WithMany().HasForeignKey(x => x.CustomerId);
            l.HasOne(x => x.Salesperson).WithMany().HasForeignKey(x => x.SalespersonId);

            // vehicles the customer is interested in (join table vehicle_lead)
            l.HasMany(x => x.CustomerInterest)
                .WithMany()
                .UsingEntity<Dictionary<string, object>>(
                    "vehicle_lead",
                    r => r.HasOne<Vehicle>().WithMany().HasForeignKey("vin"),
                    j => j.HasOne<Lead>().WithMany().HasForeignKey("lead_id"));
        });

        model.Entity<Deal>(d =>
        {
            d.ToTable("deal");
            d.HasKey(x => x.DealId);
            d.HasOne(x => x.Lead).WithMany().HasForeignKey(x => x.LeadId);
            d.HasOne(x => x.Vehicle).WithMany().HasForeignKey(x => x.Vin);
            d.HasOne(x => x.Sale).WithOne(s => s.Deal).HasForeignKey<Sale>(s => s.DealId); // deal 1 -> 0..1 sale
        });

        // ---------- Sales + Commissions ----------

        model.Entity<Sale>(s =>
        {
            s.ToTable("sale");
            s.HasKey(x => x.SaleId);
            s.Property(x => x.Tax).ValueGeneratedOnAdd();   // DB trigger sets it; EF reads it back after insert

            s.HasMany(x => x.Commissions)   // one sale -> many commissions
                .WithOne()
                .HasForeignKey(c => c.SaleId);
        });

        model.Entity<Commission>(c =>
        {
            c.ToTable("commission");
            c.HasKey(x => x.CommissionId);
        });

        // ---------- Appointments (TPT: appointment -> test_drive / vehicle_service) ----------

        model.Entity<Appointment>(a =>
        {
            a.ToTable("appointment");
            a.HasKey(x => x.AppointmentId);
            a.UseTptMappingStrategy();
            a.HasOne(x => x.Customer).WithMany().HasForeignKey(x => x.CustomerId);
        });

        model.Entity<TestDriveAppointment>(t =>
        {
            t.ToTable("test_drive");
            t.HasOne(x => x.Salesperson).WithMany().HasForeignKey(x => x.SalespersonId);
        });

        model.Entity<ServiceAppointment>(s =>
        {
            s.ToTable("vehicle_service");
            s.HasOne(x => x.Vehicle).WithMany().HasForeignKey(x => x.Vin);
            s.HasMany(x => x.ServiceTypes)
                .WithMany(t => t.ServiceAppointments)
                .UsingEntity<Dictionary<string, object>>(
                    "vehicle_service_type",
                    r => r.HasOne<ServiceType>().WithMany().HasForeignKey("service_type_id"),
                    l => l.HasOne<ServiceAppointment>().WithMany().HasForeignKey("appointment_id"));
        });

        model.Entity<ServiceType>(st => st.ToTable("service_type"));
    }
}