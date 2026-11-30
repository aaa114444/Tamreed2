BEGIN TRANSACTION;
GO

CREATE TABLE [CallbackRequests] (
    [Id] uniqueidentifier NOT NULL,
    [Name] nvarchar(120) NOT NULL,
    [MobileNumber] nvarchar(30) NOT NULL,
    [ServicesNeeded] nvarchar(max) NOT NULL,
    [Message] nvarchar(1000) NULL,
    [Status] nvarchar(30) NOT NULL,
    [CreatedAtUtc] datetimeoffset NOT NULL,
    [UpdatedAtUtc] datetimeoffset NULL,
    CONSTRAINT [PK_CallbackRequests] PRIMARY KEY ([Id])
);
GO

CREATE INDEX [IX_CallbackRequests_CreatedAtUtc] ON [CallbackRequests] ([CreatedAtUtc]);
GO

CREATE INDEX [IX_CallbackRequests_Status] ON [CallbackRequests] ([Status]);
GO

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261122134926_AddCallbackRequests', N'8.0.11');
GO

COMMIT;
GO

