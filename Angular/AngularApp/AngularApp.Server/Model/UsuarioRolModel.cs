namespace AngularApp.Server.Model
{
    public class UsuarioRolModel
    {
        public int UsuarioId { get; set; }
        public UsuariosModel Usuario { get; set; } = null!;

        public int RolId { get; set; }
        // ⚠️ Si tu clase se llama RolModel, cambia el tipo aquí:
        public RolesModel Rol { get; set; } = null!;
    }
}
