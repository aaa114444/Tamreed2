using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Tamreed2.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddBookingPhoneNumber : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
    name: "PhoneNumber",
    table: "Bookings",
    type: "nvarchar(30)",
    maxLength: 30,
    nullable: true);

migrationBuilder.Sql(
    "UPDATE [Bookings] SET [PhoneNumber] = N'Not provided' WHERE [PhoneNumber] IS NULL;");

migrationBuilder.AlterColumn<string>(
    name: "PhoneNumber",
    table: "Bookings",
    type: "nvarchar(30)",
    maxLength: 30,
    nullable: false,
    oldClrType: typeof(string),
    oldType: "nvarchar(30)",
    oldMaxLength: 30,
    oldNullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PhoneNumber",
                table: "Bookings");
        }
    }
}
