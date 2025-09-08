using AngularApp.Server.Model;
using Microsoft.EntityFrameworkCore;

namespace AngularApp.Server.Data
{
    public class ServerDbContext: DbContext
    {
        public ServerDbContext(DbContextOptions db):base(db)
        {
           
        }
        public DbSet<ClientesModel> Clientes { get; set; }
        // NUEVO
        public DbSet<ProductosModel> Productos { get; set; }
        public DbSet<RolesModel> Roles { get; set; }
        public DbSet<AccesosModel> Accesos { get; set; }

        public DbSet<AngularApp.Server.Model.UsuariosModel> UsuariosModel { get; set; }
        public DbSet<UsuarioRolModel> UsuarioRoles { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Clave compuesta y relaciones para la tabla puente
            modelBuilder.Entity<UsuarioRolModel>()
                .HasKey(x => new { x.UsuarioId, x.RolId });

            modelBuilder.Entity<UsuarioRolModel>()
                .HasOne(x => x.Usuario)
                .WithMany(u => u.UsuarioRoles)
                .HasForeignKey(x => x.UsuarioId);

            modelBuilder.Entity<UsuarioRolModel>()
                .HasOne(x => x.Rol)
                .WithMany()                 // no toco tu RolesModel, por eso sin navegación inversa
                .HasForeignKey(x => x.RolId);
        }
    }
}
