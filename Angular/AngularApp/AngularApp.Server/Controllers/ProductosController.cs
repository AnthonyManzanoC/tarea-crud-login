using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AngularApp.Server.Data;
using AngularApp.Server.Model;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AngularApp.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductosController : ControllerBase
    {
        private readonly ServerDbContext _context;

        public ProductosController(ServerDbContext context)
        {
            _context = context;
        }

        // GET: api/Productos
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductosModel>>> GetProductos()
        {
            return await _context.Productos.ToListAsync();
        }

        // GET: api/Productos/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ProductosModel>> GetProductosModel(int id)
        {
            var producto = await _context.Productos.FindAsync(id);

            if (producto == null)
            {
                return NotFound();
            }

            return producto;
        }

        // PUT: api/Productos/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutProductosModel(int id, ProductosModel productosModel)
        {
            if (id != productosModel.Id)
            {
                return BadRequest(); // 400
            }

            _context.Entry(productosModel).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ProductosModelExists(id))
                {
                    return NotFound(); // 404
                }
                else
                {
                    throw; // 500
                }
            }

            return Ok(productosModel); // 200 (igual que tu ClientesController)
        }

        // POST: api/Productos
        [HttpPost]
        public async Task<ActionResult<ProductosModel>> PostProductosModel(ProductosModel productosModel)
        {
            _context.Productos.Add(productosModel);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetProductosModel), new { id = productosModel.Id }, productosModel);
        }

        // DELETE: api/Productos/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProductosModel(int id)
        {
            var producto = await _context.Productos.FindAsync(id);
            if (producto == null)
            {
                return NotFound();
            }

            _context.Productos.Remove(producto);
            await _context.SaveChangesAsync();

            return Ok(id); // igual que Clientes → tu Angular espera number
        }

        private bool ProductosModelExists(int id)
        {
            return _context.Productos.Any(e => e.Id == id);
        }
    }
}
