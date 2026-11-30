BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261130012352_AddWebsiteSettings'
)
BEGIN
    CREATE TABLE [WebsiteSettings] (
        [Id] uniqueidentifier NOT NULL,
        [PhoneNumber] nvarchar(30) NOT NULL,
        [WhatsAppNumber] nvarchar(30) NOT NULL,
        [FacebookUrl] nvarchar(500) NOT NULL,
        [InstagramUrl] nvarchar(500) NOT NULL,
        [TikTokUrl] nvarchar(500) NOT NULL,
        [YouTubeUrl] nvarchar(500) NOT NULL,
        [LinkedInUrl] nvarchar(500) NOT NULL,
        CONSTRAINT [PK_WebsiteSettings] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261130012352_AddWebsiteSettings'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261130012352_AddWebsiteSettings', N'8.0.11');
END;
GO

COMMIT;
GO

