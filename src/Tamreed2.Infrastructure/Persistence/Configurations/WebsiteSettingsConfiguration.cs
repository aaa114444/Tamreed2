using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Tamreed2.Domain.WebsiteSettings;

namespace Tamreed2.Infrastructure.Persistence.Configurations;

public sealed class WebsiteSettingsConfiguration
    : IEntityTypeConfiguration<WebsiteSettings>
{
    public void Configure(EntityTypeBuilder<WebsiteSettings> builder)
    {
        builder.ToTable("WebsiteSettings");

        builder.HasKey(settings => settings.Id);

        builder.Property(settings => settings.PhoneNumber)
            .HasMaxLength(30)
            .IsRequired();

        builder.Property(settings => settings.WhatsAppNumber)
            .HasMaxLength(30)
            .IsRequired();

        builder.Property(settings => settings.FacebookUrl)
            .HasMaxLength(500)
            .IsRequired();

        builder.Property(settings => settings.InstagramUrl)
            .HasMaxLength(500)
            .IsRequired();

        builder.Property(settings => settings.TikTokUrl)
            .HasMaxLength(500)
            .IsRequired();

        builder.Property(settings => settings.YouTubeUrl)
            .HasMaxLength(500)
            .IsRequired();

        builder.Property(settings => settings.LinkedInUrl)
            .HasMaxLength(500)
            .IsRequired();
        builder.Property(settings => settings.HomeHeroImageUrl)
            .HasMaxLength(1000)
            .IsRequired(false);
    }
}
