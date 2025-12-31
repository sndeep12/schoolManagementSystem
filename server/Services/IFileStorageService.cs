using System.IO;
using System.Threading.Tasks;

namespace SchoolSys.API.Services
{
    public interface IFileStorageService
    {
        Task<string> UploadFileAsync(Stream fileStream, string fileName, string contentType);
        Task<Stream> DownloadFileAsync(string fileId);
        Task DeleteFileAsync(string fileId);
    }
}
