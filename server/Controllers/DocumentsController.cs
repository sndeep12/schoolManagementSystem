using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using SchoolSys.API.Services;
using System.Security.Claims;

namespace SchoolSys.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class DocumentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IFileStorageService _fileService;

        public DocumentsController(ApplicationDbContext context, IFileStorageService fileService)
        {
            _context = context;
            _fileService = fileService;
        }

        [HttpPost("upload")]
        public async Task<IActionResult> Upload(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded.");

            // Validation: Max 10MB
            if (file.Length > 10 * 1024 * 1024)
                return BadRequest("File size exceeds 10MB limit.");

            // Validation: PDF or Images
            var allowedTypes = new[] { "application/pdf", "image/jpeg", "image/png", "image/jpg" };
            if (!allowedTypes.Contains(file.ContentType.ToLower()))
                return BadRequest("Only PDF and Image files (JPG, PNG) are allowed.");

            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var userRole = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.Role)?.Value;

            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
                return Unauthorized();

            System.Console.WriteLine($"[Upload] User: {userId}, Role: {userRole}, File: {file.FileName}");

            var mongoFileId = await _fileService.UploadFileAsync(file.OpenReadStream(), file.FileName, file.ContentType);

            var doc = new StudentDocument
            {
                UserId = userId,
                DocumentName = Path.GetFileNameWithoutExtension(file.FileName),
                FileName = file.FileName,
                FileSize = file.Length,
                ContentType = file.ContentType,
                FileId = mongoFileId,
                UploadedOn = DateTime.UtcNow,
                UploadedBy = $"{userRole} ({userId})"
            };

            _context.StudentDocuments.Add(doc);
            await _context.SaveChangesAsync();

            return Ok(doc);
        }

        [HttpGet]
        public async Task<IActionResult> GetDocuments()
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
                return Unauthorized();

            var docs = await _context.StudentDocuments
                .AsNoTracking()
                .Where(d => d.UserId == userId)
                .OrderByDescending(d => d.UploadedOn)
                .ToListAsync();

            return Ok(docs);
        }

        [HttpGet("{id}/download")]
        public async Task<IActionResult> Download(int id)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
                return Unauthorized();

            var doc = await _context.StudentDocuments.FindAsync(id);
            if (doc == null) return NotFound();

            // Determine access: Owner or Admin/Teacher
            // For now strict owner check:
            if (doc.UserId != userId) return Forbid();

            var stream = await _fileService.DownloadFileAsync(doc.FileId);
            return File(stream, doc.ContentType, doc.FileName);
        }
        
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
             var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
                return Unauthorized();

            var doc = await _context.StudentDocuments.FindAsync(id);
            if (doc == null) return NotFound();
            
             if (doc.UserId != userId) return Forbid();

            // Delete from Mongo
            await _fileService.DeleteFileAsync(doc.FileId);

            _context.StudentDocuments.Remove(doc);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
