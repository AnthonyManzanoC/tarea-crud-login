using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AngularApp.Server.Data;
using AngularApp.Server.Model;

namespace AngularApp.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsuariosController : ControllerBase
    {
        private readonly ServerDbContext _context;

        public UsuariosController(ServerDbContext context)
        {
            _context = context;
        }

        // GET: api/Usuarios
        [HttpGet]
        public async Task<ActionResult<IEnumerable<UsuariosModel>>> GetUsuariosModel()
        {
            return await _context.UsuariosModel.ToListAsync();
        }

        // GET: api/Usuarios/5
        [HttpGet("{id}")]
        public async Task<ActionResult<UsuariosModel>> GetUsuariosModel(int id)
        {
            var usuariosModel = await _context.UsuariosModel.FindAsync(id);
            if (usuariosModel == null) return NotFound();
            return usuariosModel;
        }

        // POST: api/Usuarios
        [HttpPost]
        public async Task<ActionResult<UsuariosModel>> PostUsuariosModel(UsuariosModel usuariosModel)
        {
            _context.UsuariosModel.Add(usuariosModel);
            await _context.SaveChangesAsync();
            return CreatedAtAction("GetUsuariosModel", new { id = usuariosModel.Id }, usuariosModel);
        }

        // ✅ LOGIN: guarda cookie con el nombre del usuario
        public record LoginDto(string Email, string Password);

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            if (dto is null || string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
                return BadRequest(new { ok = false, message = "Datos inválidos" });

            var user = await _context.UsuariosModel
                .FirstOrDefaultAsync(u => u.correo == dto.Email && u.pwd == dto.Password);

            if (user is null) return Unauthorized(new { ok = false, message = "Credenciales inválidas" });

            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,                 // usa HTTPS
                SameSite = SameSiteMode.None,  // permite envío cross-site (4200 → 7112)
                Expires = DateTimeOffset.UtcNow.AddHours(8)
            };

            Response.Cookies.Append("session_user", user.nombre, cookieOptions);

            return Ok(new { ok = true, nombre = user.nombre });
        }

        // ✅ SESSION: valida si la cookie existe y devuelve el nombre
        [HttpGet("session")]
        public IActionResult Session()
        {
            if (Request.Cookies.TryGetValue("session_user", out var nombre))
            {
                return Ok(new { ok = true, nombre });
            }
            return Unauthorized(new { ok = false });
        }

        // ✅ LOGOUT: borra la cookie
        [HttpPost("logout")]
        public IActionResult Logout()
        {
            Response.Cookies.Delete("session_user", new CookieOptions
            {
                Secure = true,
                SameSite = SameSiteMode.None
            });
            return Ok(new { ok = true });
        }

        // PUT: api/Usuarios/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutUsuariosModel(int id, UsuariosModel usuariosModel)
        {
            if (id != usuariosModel.Id) return BadRequest();

            _context.Entry(usuariosModel).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                return Ok(usuariosModel);
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.UsuariosModel.Any(e => e.Id == id))
                    return NotFound();
                throw;
            }
        }
        // === ROLES POR USUARIO ===
        public record RolesDto(List<int> Roles);

        // GET: api/Usuarios/{id}/roles → [1,2,3]
        [HttpGet("{id}/roles")]
        public async Task<ActionResult<IEnumerable<int>>> GetRolesDeUsuario(int id)
        {
            var exists = await _context.UsuariosModel.AnyAsync(u => u.Id == id);
            if (!exists) return NotFound();

            var roleIds = await _context.UsuarioRoles
                .Where(ur => ur.UsuarioId == id)
                .Select(ur => ur.RolId)
                .ToListAsync();

            return Ok(roleIds);
        }

        // POST: api/Usuarios/{id}/roles  body: { "roles": [1,3] }
        [HttpPost("{id}/roles")]
        public async Task<IActionResult> SetRolesDeUsuario(int id, [FromBody] RolesDto dto)
        {
            var user = await _context.UsuariosModel
                .Include(u => u.UsuarioRoles)
                .FirstOrDefaultAsync(u => u.Id == id);

            if (user is null) return NotFound();

            // Validar roles que existen en tu tabla Roles
            var validos = await _context.Roles
                .Where(r => dto.Roles.Contains(r.Id))
                .Select(r => r.Id)
                .ToListAsync();

            // Reemplazo sencillo
            _context.UsuarioRoles.RemoveRange(user.UsuarioRoles);
            foreach (var rid in validos)
                _context.UsuarioRoles.Add(new UsuarioRolModel { UsuarioId = id, RolId = rid });

            await _context.SaveChangesAsync();
            return Ok(new { ok = true, roles = validos });
        }
 
        // DELETE: api/Usuarios/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUsuariosModel(int id)
        {
            var usuariosModel = await _context.UsuariosModel.FindAsync(id);
            if (usuariosModel == null) return NotFound();

            _context.UsuariosModel.Remove(usuariosModel);
            await _context.SaveChangesAsync();

            return Ok(id);
        }
    }
}
