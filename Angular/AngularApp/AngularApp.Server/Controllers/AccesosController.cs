using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AngularApp.Server.Data;
using AngularApp.Server.Model;

namespace AngularApp.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AccesosController : ControllerBase
    {
        private readonly ServerDbContext _context;
        public AccesosController(ServerDbContext context) { _context = context; }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<AccesosModel>>> Get() =>
            await _context.Accesos.AsNoTracking().ToListAsync();

        [HttpGet("{id}")]
        public async Task<ActionResult<AccesosModel>> Get(int id)
        {
            var item = await _context.Accesos.FindAsync(id);
            if (item == null) return NotFound();
            return item;
        }

        [HttpPost]
        public async Task<ActionResult<AccesosModel>> Post(AccesosModel model)
        {
            _context.Accesos.Add(model);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = model.Id }, model);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, AccesosModel model)
        {
            if (id != model.Id) return BadRequest();
            _context.Entry(model).State = EntityState.Modified;
            try { await _context.SaveChangesAsync(); }
            catch (DbUpdateConcurrencyException)
            {
                if (!await _context.Accesos.AnyAsync(x => x.Id == id)) return NotFound();
                throw;
            }
            return Ok(model);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var item = await _context.Accesos.FindAsync(id);
            if (item == null) return NotFound();
            _context.Accesos.Remove(item);
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
