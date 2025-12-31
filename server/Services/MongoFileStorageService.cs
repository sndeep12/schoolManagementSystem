using MongoDB.Driver;
using MongoDB.Driver.GridFS;
using System.IO;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using System;

namespace SchoolSys.API.Services
{
    public class MongoFileStorageService : IFileStorageService
    {
        private readonly IGridFSBucket _gridFS;
        private readonly string _localUploadPath;
        private bool _isMongoAvailable = true;

        public MongoFileStorageService(IConfiguration configuration)
        {
            var connectionString = configuration.GetConnectionString("MongoDbConnection");
            var databaseName = configuration["MongoDbDatabaseName"] ?? "SchoolSysFiles";
            _localUploadPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");

            if (!Directory.Exists(_localUploadPath))
            {
                Directory.CreateDirectory(_localUploadPath);
            }

            try 
            {
                var client = new MongoClient(connectionString);
                // Quick check if we can list databases (timeout 2 sec)
                using (var cts = new System.Threading.CancellationTokenSource(TimeSpan.FromSeconds(2)))
                {
                    client.ListDatabaseNames(cts.Token);
                }
                var database = client.GetDatabase(databaseName);
                _gridFS = new GridFSBucket(database);
            }
            catch
            {
                _isMongoAvailable = false;
                System.Console.WriteLine("MongoDB not available. Using local storage.");
            }
        }

        public async Task<string> UploadFileAsync(Stream fileStream, string fileName, string contentType)
        {
            if (_isMongoAvailable)
            {
                try
                {
                    var options = new GridFSUploadOptions
                    {
                        Metadata = new MongoDB.Bson.BsonDocument
                        {
                            { "ContentType", contentType }
                        }
                    };

                    var id = await _gridFS.UploadFromStreamAsync(fileName, fileStream, options);
                    return id.ToString();
                }
                catch (Exception ex)
                {
                    System.Console.WriteLine($"Mongo Upload Failed: {ex.Message}. Falling back to local.");
                    // Fallback to local
                }
            }

            // Local Fallback
            var uniqueFileName = $"{Guid.NewGuid()}_{fileName}";
            var filePath = Path.Combine(_localUploadPath, uniqueFileName);
            
            using (var localStream = new FileStream(filePath, FileMode.Create))
            {
                fileStream.Position = 0; // Reset position for fallback
                await fileStream.CopyToAsync(localStream);
            }
            
            return $"LOCAL:{uniqueFileName}";
        }

        public async Task<Stream> DownloadFileAsync(string fileId)
        {
            if (fileId.StartsWith("LOCAL:"))
            {
                var fileName = fileId.Substring(6);
                var filePath = Path.Combine(_localUploadPath, fileName);
                if (!File.Exists(filePath)) throw new FileNotFoundException("Local file not found");
                return new FileStream(filePath, FileMode.Open, FileAccess.Read);
            }
            
            if (!_isMongoAvailable) throw new System.Exception("MongoDB not available and file is not local");

            if (!MongoDB.Bson.ObjectId.TryParse(fileId, out var objectId))
            {
                throw new System.ArgumentException("Invalid file ID format");
            }
            
            return await _gridFS.OpenDownloadStreamAsync(objectId);
        }

        public async Task DeleteFileAsync(string fileId)
        {
            if (fileId.StartsWith("LOCAL:"))
            {
                var fileName = fileId.Substring(6);
                var filePath = Path.Combine(_localUploadPath, fileName);
                if (File.Exists(filePath)) File.Delete(filePath);
                return;
            }

             if (!_isMongoAvailable) return;

             if (!MongoDB.Bson.ObjectId.TryParse(fileId, out var objectId))
            {
                throw new System.ArgumentException("Invalid file ID format");
            }

            await _gridFS.DeleteAsync(objectId);
        }
    }
}
