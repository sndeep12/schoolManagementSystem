using Microsoft.AspNetCore.Mvc;
using SchoolSys.API.Services;
using System.Threading.Tasks;

namespace SchoolSys.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FilesController : ControllerBase
    {
        private readonly IFileStorageService _fileStorageService;

        public FilesController(IFileStorageService fileStorageService)
        {
            _fileStorageService = fileStorageService;
        }

        [HttpPost("upload")]
        public async Task<IActionResult> Upload(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded.");

            using var stream = file.OpenReadStream();
            var fileId = await _fileStorageService.UploadFileAsync(stream, file.FileName, file.ContentType);

            return Ok(new { FileId = fileId, FileName = file.FileName });
        }

        [HttpGet("download/{id}")]
        public async Task<IActionResult> Download(string id)
        {
            try
            {
                var stream = await _fileStorageService.DownloadFileAsync(id);
                return File(stream, "application/octet-stream", id); // Ideally, store and retrieve original filename/content-type
            }
            catch (System.Exception ex)
            {
                return NotFound(ex.Message);
            }
        }
        
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
             try
            {
                await _fileStorageService.DeleteFileAsync(id);
                return NoContent();
            }
            catch (System.Exception ex)
            {
                return NotFound(ex.Message);
            }
        }
    }
}
