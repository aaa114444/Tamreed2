using Microsoft.EntityFrameworkCore;
using Tamreed2.Domain.Articles;
using Tamreed2.Domain.Bookings;
using Tamreed2.Domain.CallbackRequests;
using Tamreed2.Domain.Services;
using Tamreed2.Domain.Users;
using Tamreed2.Domain.WebsiteSettings;

namespace Tamreed2.Infrastructure.Persistence;

public sealed class Tamreed2DbContext : DbContext
{
    public Tamreed2DbContext(
        DbContextOptions<Tamreed2DbContext> options)
        : base(options)
    {
    }

    public DbSet<Article> Articles => Set<Article>();

    public DbSet<CallbackRequest> CallbackRequests => Set<CallbackRequest>();

    public DbSet<Booking> Bookings => Set<Booking>();

    public DbSet<Service> Services => Set<Service>();

    public DbSet<User> Users => Set<User>();

    public DbSet<WebsiteSettings> WebsiteSettings => Set<WebsiteSettings>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(
            typeof(Tamreed2DbContext).Assembly);
    }
}


