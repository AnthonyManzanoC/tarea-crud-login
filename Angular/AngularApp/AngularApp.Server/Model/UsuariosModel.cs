namespace AngularApp.Server.Model
{
    public class UsuariosModel
    {
        public int Id { get; set; }
        public string nombre { get; set; } = string.Empty;
        public string correo { get; set; } = string.Empty;
        public string pwd { get; set; } = string.Empty;
        public ICollection<UsuarioRolModel> UsuarioRoles { get; set; } = new List<UsuarioRolModel>();

    }
}