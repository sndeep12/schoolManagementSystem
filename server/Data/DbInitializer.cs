using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace SchoolSys.API.Data
{
    public static class DbInitializer
    {
        public static async Task Initialize(ApplicationDbContext context)
        {
            // Ensure database is created and migrations are applied
            // await context.Database.EnsureDeletedAsync(); 
            await context.Database.MigrateAsync();
            Console.WriteLine("[Seeding] Database initialization started...");

            // Seed Roles
            if (!await context.Roles.AnyAsync())
            {
                var roles = new List<Role>
                {
                    new Role { RoleName = "SuperAdmin", Description = "System Administrator" },
                    new Role { RoleName = "Admin", Description = "School Administrator" },
                    new Role { RoleName = "Teacher", Description = "Teaching Staff" },
                    new Role { RoleName = "Principal", Description = "School Principal" },
                    new Role { RoleName = "Student", Description = "Student" },
                    new Role { RoleName = "Parent", Description = "Parent/Guardian" }
                };
                context.Roles.AddRange(roles);
                await context.SaveChangesAsync();
            }

            // Ensure Principal Role exists (backfill for existing DBs)
            if (!await context.Roles.AnyAsync(r => r.RoleName == "Principal"))
            {
                context.Roles.Add(new Role { RoleName = "Principal", Description = "School Principal" });
                await context.SaveChangesAsync();
            }

            // Seed School (Tenant)
            var school = await context.Schools.FirstOrDefaultAsync(s => s.Name == "Demo School");
            if (school == null)
            {
                var schoolAddress = new Address
                {
                    Line1 = "123 Education Lane",
                    City = "Knowledge City",
                    State = "State",
                    Country = "Country",
                    Pincode = "12345",
                    CreatedAt = DateTime.UtcNow
                };
                context.Addresses.Add(schoolAddress);
                await context.SaveChangesAsync();

                school = new School
                {
                    Name = "Demo School",
                    ContactNumber = "123-456-7890",
                    AddressId = schoolAddress.AddressId,
                    AttendanceMode = "Period"
                };
                context.Schools.Add(school);
                await context.SaveChangesAsync();
            }

            // Seed Branch
            var branch = await context.Branches.FirstOrDefaultAsync(b => b.Name == "Main Branch" && b.SchoolId == school.SchoolId);
            if (branch == null)
            {
                var branchAddress = new Address
                {
                    Line1 = "123 Education Lane",
                    City = "Knowledge City",
                    State = "State",
                    Country = "Country",
                    Pincode = "12345",
                    CreatedAt = DateTime.UtcNow
                };
                context.Addresses.Add(branchAddress);
                await context.SaveChangesAsync();

                branch = new Branch
                {
                    SchoolId = school.SchoolId,
                    Name = "Main Branch",
                    ContactNumber = "123-456-7890",
                    AddressId = branchAddress.AddressId
                };
                context.Branches.Add(branch);
                await context.SaveChangesAsync();
            }

            // Seed Subjects
            if (!await context.Subjects.AnyAsync())
            {
                context.Subjects.AddRange(
                    new Subject { SubjectName = "English", Description = "Core Subject" },
                    new Subject { SubjectName = "Mathematics", Description = "Core Subject" },
                    new Subject { SubjectName = "Science", Description = "Core Subject" },
                    new Subject { SubjectName = "Social Studies", Description = "Core Subject" },
                    new Subject { SubjectName = "ICT", Description = "Core Subject" },
                    new Subject { SubjectName = "Hindi", Description = "Core Subject" },
                    new Subject { SubjectName = "Art", Description = "Foundation Subject" },
                    new Subject { SubjectName = "French", Description = "Optional Language", IsOptional = true },
                    new Subject { SubjectName = "Spanish", Description = "Optional Language", IsOptional = true },
                    new Subject { SubjectName = "German", Description = "Optional Language", IsOptional = true }
                );
                await context.SaveChangesAsync();
            }


            // Seed Teachers
            var teacherRole = await context.Roles.FirstOrDefaultAsync(r => r.RoleName == "Teacher");
            if (teacherRole != null && !await context.Teachers.AnyAsync())
            {
                var teacherData = new[]
                {
                    new { First = "Teacher", Last = "Demo", Email = "teacher@school.com" },
                    new { First = "Kirthika", Last = "Patt Vartdhan", Email = "kirthika@school.com" },
                    new { First = "Hina", Last = "Asif", Email = "hina@school.com" },
                    new { First = "Chandrakala", Last = "S P", Email = "chandrakala@school.com" },
                    new { First = "Kavitha", Last = "S", Email = "kavitha@school.com" },
                    new { First = "Jayanthi", Last = "M", Email = "jayanthi@school.com" }
                };

                foreach (var t in teacherData)
                {
                    var user = new User
                    {
                        FirstName = t.First,
                        LastName = t.Last,
                        Email = t.Email,
                        RoleId = teacherRole.RoleId,
                        PhoneNumber = "555-0000",
                        Dob = DateTime.UtcNow.AddYears(-30),
                        Gender = Gender.Female,
                        PasswordHash = "XohImNooBHFR0OVvjcYpJ3NgPQ1qq73WKhHvch0VQtg=" // "password"
                    };
                    context.Users.Add(user);
                    await context.SaveChangesAsync();

                    context.Teachers.Add(new Teacher { UserId = user.UserId });
                }
                await context.SaveChangesAsync();
            }

            // Create/Get Class
            var class5A = await context.Classes.FirstOrDefaultAsync(c => c.ClassName == "Class 5" && c.Section == "A");
            if (class5A == null)
            {
                class5A = new Class { ClassName = "Class 5", Section = "A", GradeLevel = 5 };
                context.Classes.Add(class5A);
                await context.SaveChangesAsync();
            }




            // Seed Demo Student and Attendance
            var studentRole = await context.Roles.FirstOrDefaultAsync(r => r.RoleName == "Student");
            if (studentRole != null && branch != null && class5A != null)
            {
                var studentUser = await context.Users.FirstOrDefaultAsync(u => u.Email == "student@school.com");
                if (studentUser == null)
                {
                    studentUser = new User
                    {
                        FirstName = "Rahul",
                        LastName = "Sharma",
                        Email = "student@school.com",
                        RoleId = studentRole.RoleId,
                        PhoneNumber = "555-1234",
                        Dob = new DateTime(2015, 5, 15),
                        Gender = Gender.Male,
                        PasswordHash = "XohImNooBHFR0OVvjcYpJ3NgPQ1qq73WKhHvch0VQtg=" // "password"
                    };
                    context.Users.Add(studentUser);
                    await context.SaveChangesAsync();
                }

                var rahulGroup = 1002;
                var student = await context.Students.FirstOrDefaultAsync(s => s.UserId == studentUser.UserId);
                if (student == null)
                {
                    student = new Student { UserId = studentUser.UserId, BranchId = branch.BranchId, SiblingGroupId = rahulGroup };
                    context.Students.Add(student);
                }
                else
                {
                    student.SiblingGroupId = rahulGroup;
                }

                var rohanUser = await context.Users.FirstOrDefaultAsync(u => u.Email == "rohan@school.com");
                if (rohanUser == null)
                {
                    rohanUser = new User
                    {
                        FirstName = "Rohan",
                        LastName = "Sharma",
                        Email = "rohan@school.com",
                        RoleId = studentRole.RoleId,
                        PhoneNumber = "555-4321",
                        Dob = new DateTime(2017, 3, 20),
                        Gender = Gender.Male,
                        PasswordHash = "XohImNooBHFR0OVvjcYpJ3NgPQ1qq73WKhHvch0VQtg="
                    };
                    context.Users.Add(rohanUser);
                    await context.SaveChangesAsync();
                }

                var rohanStudent = await context.Students.FirstOrDefaultAsync(s => s.UserId == rohanUser.UserId);
                if (rohanStudent == null)
                {
                    rohanStudent = new Student { UserId = rohanUser.UserId, BranchId = branch.BranchId, SiblingGroupId = rahulGroup };
                    context.Students.Add(rohanStudent);
                }
                else
                {
                    rohanStudent.SiblingGroupId = rahulGroup;
                }

                var savitriUser = await context.Users.FirstOrDefaultAsync(u => u.Email == "savitri@school.com");
                if (savitriUser == null)
                {
                    savitriUser = new User
                    {
                        FirstName = "Savitri",
                        LastName = "Sharma",
                        Email = "savitri@school.com",
                        RoleId = studentRole.RoleId,
                        PhoneNumber = "555-5555",
                        Dob = new DateTime(2018, 1, 1),
                        Gender = Gender.Female,
                        PasswordHash = "XohImNooBHFR0OVvjcYpJ3NgPQ1qq73WKhHvch0VQtg="
                    };
                    context.Users.Add(savitriUser);
                    await context.SaveChangesAsync();
                }

                var savitriStudent = await context.Students.FirstOrDefaultAsync(s => s.UserId == savitriUser.UserId);
                if (savitriStudent == null)
                {
                    savitriStudent = new Student { UserId = savitriUser.UserId, BranchId = branch.BranchId, SiblingGroupId = rahulGroup };
                    context.Students.Add(savitriStudent);
                }
                else
                {
                    savitriStudent.SiblingGroupId = rahulGroup;
                }
                await context.SaveChangesAsync();

                // Seed Attendance for Rahul
                if (!await context.Attendances.AnyAsync(a => a.StudentId == student.StudentId))
                {
                    var sessions = await context.Sessions.Where(s => s.ClassId == class5A.ClassId).OrderBy(s => s.SessionOrder).ToListAsync();
                    foreach (var session in sessions)
                    {
                        context.Attendances.Add(new Attendance
                        {
                            StudentId = student.StudentId,
                            ClassId = class5A.ClassId,
                            Date = new DateTime(2025, 12, 5),
                            Status = AttendanceStatus.Present,
                            SessionId = session.SessionId,
                            CreatedAt = DateTime.UtcNow
                        });
                    }
                    await context.SaveChangesAsync();
                }

                // Seed Attendance for Rohan (the sibling)
                if (rohanStudent != null && !await context.Attendances.AnyAsync(a => a.StudentId == rohanStudent.StudentId))
                {
                    var sessions = await context.Sessions.Where(s => s.ClassId == class5A.ClassId).OrderBy(s => s.SessionOrder).ToListAsync();
                    int count = 0;
                    foreach (var session in sessions)
                    {
                        // Give Rohan some absences for variety
                        var status = (count % 2 == 0) ? AttendanceStatus.Present : AttendanceStatus.Absent;
                        context.Attendances.Add(new Attendance
                        {
                            StudentId = rohanStudent.StudentId,
                            ClassId = class5A.ClassId,
                            Date = new DateTime(2025, 12, 5),
                            Status = status,
                            SessionId = session.SessionId,
                            CreatedAt = DateTime.UtcNow
                        });
                        count++;
                    }
                    await context.SaveChangesAsync();
                }

                // Seed Enrollments for Rahul and Rohan
                if (!await context.Enrollments.AnyAsync(e => e.StudentId == student.StudentId))
                {
                    context.Enrollments.Add(new Enrollment { StudentId = student.StudentId, ClassId = class5A.ClassId, EnrollmentDate = new DateTime(2025, 4, 1) });
                }
                if (rohanStudent != null && !await context.Enrollments.AnyAsync(e => e.StudentId == rohanStudent.StudentId))
                {
                    var cls3A = await context.Classes.FirstOrDefaultAsync(c => c.ClassName == "Class 3");
                    if (cls3A == null)
                    {
                        cls3A = new Class { ClassName = "Class 3", Section = "A", GradeLevel = 3 };
                        context.Classes.Add(cls3A);
                        await context.SaveChangesAsync();
                    }
                    context.Enrollments.Add(new Enrollment { StudentId = rohanStudent.StudentId, ClassId = cls3A.ClassId, EnrollmentDate = new DateTime(2025, 4, 1) });
                }

                if (savitriStudent != null && !await context.Enrollments.AnyAsync(e => e.StudentId == savitriStudent.StudentId))
                {
                    context.Enrollments.Add(new Enrollment { StudentId = savitriStudent.StudentId, ClassId = class5A.ClassId, EnrollmentDate = new DateTime(2025, 4, 1) });
                }
                await context.SaveChangesAsync();
                await context.SaveChangesAsync();
            }

            // Seed Books
            if (!await context.Books.AnyAsync())
            {
                var books = new List<Book>
                {
                    new Book { Title = "Harry Potter and the Sorcerer's Stone", Author = "J.K. Rowling", Category = "Fiction", TotalCopies = 5, AvailableCopies = 5, ShelfLocation = "A1", ISBN = "978-0590353427" },
                    new Book { Title = "A Brief History of Time", Author = "Stephen Hawking", Category = "Science", TotalCopies = 3, AvailableCopies = 3, ShelfLocation = "S1", ISBN = "978-0553380163" },
                    new Book { Title = "The Great Gatsby", Author = "F. Scott Fitzgerald", Category = "Classic", TotalCopies = 2, AvailableCopies = 2, ShelfLocation = "C1", ISBN = "978-0743273565" },
                    new Book { Title = "Introduction to Algorithms", Author = "Cormen et al.", Category = "Education", TotalCopies = 10, AvailableCopies = 10, ShelfLocation = "E1", ISBN = "978-0262033848" }
                };
                context.Books.AddRange(books);
                await context.SaveChangesAsync();
            }

            // Seed Announcements
            if (!await context.Announcements.AnyAsync())
            {
                var adminUser = await context.Users.FirstOrDefaultAsync(u => u.Role.RoleName == "Teacher");
                if (adminUser != null)
                {
                    context.Announcements.Add(new Announcement
                    {
                        Title = "Welcome to the new implementation!",
                        Content = "We have updated the library and payment systems.",
                        PostedBy = adminUser.UserId,
                        CreatedAt = DateTime.UtcNow
                    });
                    await context.SaveChangesAsync();
                }
            }

            // Seed Parent
            var parentRole = await context.Roles.FirstOrDefaultAsync(r => r.RoleName == "Parent");
            if (parentRole != null)
            {
                var parentUser = await context.Users.FirstOrDefaultAsync(u => u.Email == "parent@school.com");
                if (parentUser == null)
                {
                    parentUser = new User
                    {
                        FirstName = "Parent",
                        LastName = "User",
                        Email = "parent@school.com",
                        RoleId = parentRole.RoleId,
                        PhoneNumber = "555-9000",
                        Dob = new DateTime(1980, 1, 1),
                        Gender = Gender.Male,
                        PasswordHash = "XohImNooBHFR0OVvjcYpJ3NgPQ1qq73WKhHvch0VQtg=" // "password"
                    };
                    context.Users.Add(parentUser);
                    await context.SaveChangesAsync();
                }
            }

            // BACKFILL PASSWORDS for existing users if missing
            var usersWithoutPassword = await context.Users.Where(u => u.PasswordHash == null || u.PasswordHash == "").ToListAsync();
            if (usersWithoutPassword.Any())
            {
                foreach (var u in usersWithoutPassword)
                {
                    u.PasswordHash = "XohImNooBHFR0OVvjcYpJ3NgPQ1qq73WKhHvch0VQtg="; // "password"
                }
                await context.SaveChangesAsync();
            }

            // Ensure teacher@school.com exists for easy testing
            var teacherTestUser = await context.Users.FirstOrDefaultAsync(u => u.Email == "teacher@school.com");
            if (teacherTestUser == null)
            {
                var teacherRoleForTest = await context.Roles.FirstOrDefaultAsync(r => r.RoleName == "Teacher");
                if (teacherRoleForTest != null)
                {
                    var newTeacher = new User
                    {
                        FirstName = "Teacher",
                        LastName = "Demo",
                        Email = "teacher@school.com",
                        RoleId = teacherRoleForTest.RoleId,
                        PhoneNumber = "555-8000",
                        Dob = DateTime.UtcNow.AddYears(-30),
                        Gender = Gender.Female,
                        PasswordHash = "XohImNooBHFR0OVvjcYpJ3NgPQ1qq73WKhHvch0VQtg=", // "password"
                        IsActive = true
                    };
                    context.Users.Add(newTeacher);
                    await context.SaveChangesAsync();

                    context.Teachers.Add(new Teacher { UserId = newTeacher.UserId });
                    await context.SaveChangesAsync();
                }
            }


            // Ensure principal@school.com exists
            var principalUser = await context.Users.FirstOrDefaultAsync(u => u.Email == "principal@school.com");
            if (principalUser == null)
            {
                var principalRole = await context.Roles.FirstOrDefaultAsync(r => r.RoleName == "Principal");
                if (principalRole != null)
                {
                    var newPrincipal = new User
                    {
                        FirstName = "Principal",
                        LastName = "User",
                        Email = "principal@school.com",
                        RoleId = principalRole.RoleId,
                        PhoneNumber = "555-9999",
                        Dob = DateTime.UtcNow.AddYears(-45),
                        Gender = Gender.Male,
                        PasswordHash = "XohImNooBHFR0OVvjcYpJ3NgPQ1qq73WKhHvch0VQtg=", // "password"
                        IsActive = true
                    };
                    context.Users.Add(newPrincipal);
                    await context.SaveChangesAsync();
                }
            }

            // --- TEACHER FEATURE SEEDING ---
            
            // 1. Seed Holidays
            if (!await context.Holidays.AnyAsync())
            {
                var holidays = new List<Holiday>
                {
                    new Holiday { SchoolId = school.SchoolId, HolidayName = "Christmas", HolidayDate = new DateTime(2025, 12, 25), Description = "Christmas Day", IsRecurring = true },
                    new Holiday { SchoolId = school.SchoolId, HolidayName = "New Year's Day", HolidayDate = new DateTime(2026, 1, 1), Description = "New Year", IsRecurring = true },
                    new Holiday { SchoolId = school.SchoolId, HolidayName = "Republic Day", HolidayDate = new DateTime(2026, 1, 26), Description = "Republic Day", IsRecurring = true }
                };
                context.Holidays.AddRange(holidays);
                await context.SaveChangesAsync();
            }

            // 2. Seed Exams & Results for Analytics
            var subMathTeacher = await context.Subjects.FirstOrDefaultAsync(s => s.SubjectName == "Math");
            var subScienceTeacher = await context.Subjects.FirstOrDefaultAsync(s => s.SubjectName == "Science");
            var class5A_Obj = await context.Classes.FirstOrDefaultAsync(c => c.ClassName == "Class 5" && c.Section == "A");

            if (class5A_Obj != null && subMathTeacher != null && subScienceTeacher != null)
            {
                if (!await context.Exams.AnyAsync())
                {
                    var exams = new List<Exam>
                    {
                        new Exam { Title = "Mid-Term Math", ClassId = class5A_Obj.ClassId, SubjectId = subMathTeacher.SubjectId, ExamDate = DateTime.UtcNow.AddDays(5) },
                        new Exam { Title = "Mid-Term Science", ClassId = class5A_Obj.ClassId, SubjectId = subScienceTeacher.SubjectId, ExamDate = DateTime.UtcNow.AddDays(7) },
                        new Exam { Title = "Quarterly Math", ClassId = class5A_Obj.ClassId, SubjectId = subMathTeacher.SubjectId, ExamDate = DateTime.UtcNow.AddMonths(-3) }
                    };
                    context.Exams.AddRange(exams);
                    await context.SaveChangesAsync();
                }

                // Seed Exam Results for "Quarterly Math"
                var qMathExam = await context.Exams.FirstOrDefaultAsync(e => e.Title == "Quarterly Math");
                if (qMathExam != null && !await context.ExamResults.AnyAsync(r => r.ExamId == qMathExam.ExamId))
                {
                    var student = await context.Students.FirstOrDefaultAsync();
                    if (student != null)
                    {
                         context.ExamResults.Add(new ExamResult { ExamId = qMathExam.ExamId, StudentId = student.StudentId, MarksObtained = 85 });
                         context.ExamResults.Add(new ExamResult { ExamId = qMathExam.ExamId, StudentId = student.StudentId, MarksObtained = 92 }); // Duplicate for analytics demo
                         await context.SaveChangesAsync();
                    }
                }
            }

            // 3. Seed Assignments (Homework)
            var teacherUserRec = await context.Users.FirstOrDefaultAsync(u => u.Email == "teacher@school.com");
            if (teacherUserRec != null)
            {
               var teacherEntity = await context.Teachers.FirstOrDefaultAsync(t => t.UserId == teacherUserRec.UserId);
            
               if (teacherEntity != null && class5A_Obj != null && subMathTeacher != null && subScienceTeacher != null)
               {
                   if (!await context.Assignments.AnyAsync())
                   {
                       context.Assignments.AddRange(new List<Assignment>
                       {
                           new Assignment { 
                               ClassId = class5A_Obj.ClassId, 
                               SubjectId = subMathTeacher.SubjectId, 
                               TeacherId = teacherEntity.TeacherId, 
                               Title = "Algebra Worksheet 1", 
                               Description = "Complete exercises 1.1 to 1.5", 
                               DueDate = DateTime.UtcNow.AddDays(2) 
                           },
                           new Assignment { 
                               ClassId = class5A_Obj.ClassId, 
                               SubjectId = subMathTeacher.SubjectId, 
                               TeacherId = teacherEntity.TeacherId, 
                               Title = "Geometry Basics", 
                               Description = "Read Chapter 4", 
                               DueDate = DateTime.UtcNow.AddDays(4) 
                           }
                       });
                       await context.SaveChangesAsync();
                   }

                   if (!await context.TeacherSubjects.AnyAsync(ts => ts.TeacherId == teacherEntity.TeacherId))
                   {
                        context.TeacherSubjects.Add(new TeacherSubject { TeacherId = teacherEntity.TeacherId, SubjectId = subMathTeacher.SubjectId, ClassId = class5A_Obj.ClassId });
                        context.TeacherSubjects.Add(new TeacherSubject { TeacherId = teacherEntity.TeacherId, SubjectId = subScienceTeacher.SubjectId, ClassId = class5A_Obj.ClassId });
                        await context.SaveChangesAsync();
                   }

                   // 5. Seed Teacher Leave
                   if (!await context.LeaveApplications.AnyAsync(l => l.TeacherId == teacherEntity.TeacherId))
                   {
                       context.LeaveApplications.Add(new LeaveApplication
                       {
                           TeacherId = teacherEntity.TeacherId,
                           LeaveType = "Casual Leave",
                           FromDate = DateTime.UtcNow.AddDays(10),
                           ToDate = DateTime.UtcNow.AddDays(11),
                           Reason = "Personal work",
                           Status = "Pending",
                           AppliedOn = DateTime.UtcNow
                       });
                       await context.SaveChangesAsync();
                   }

                   // Ensure at least one SICK LEAVE exists for testing (Force Seed)
                   context.LeaveApplications.Add(new LeaveApplication
                   {
                       TeacherId = teacherEntity.TeacherId,
                       LeaveType = "Sick Leave",
                       FromDate = DateTime.UtcNow.AddDays(5),
                       ToDate = DateTime.UtcNow.AddDays(7),
                       Reason = "Viral Fever (Test)",
                       Status = "Pending",
                       AppliedOn = DateTime.UtcNow
                   });
                   await context.SaveChangesAsync();
               }
            }

            // --- ROBUST SEEDING FOR PRINCIPAL DASHBOARD ---
            var anyTeacher = await context.Teachers.Include(t => t.User).FirstOrDefaultAsync();
            
            // Seed Leave Entitlements
            if (!context.LeaveEntitlements.Any())
            {
                var entitlements = new List<LeaveEntitlement>
                {
                    new LeaveEntitlement { Role = "Teacher", LeaveType = "Sick Leave", TotalDays = 10 },
                    new LeaveEntitlement { Role = "Teacher", LeaveType = "Casual Leave", TotalDays = 12 },
                    new LeaveEntitlement { Role = "Teacher", LeaveType = "Medical Leave", TotalDays = 15 },
                    new LeaveEntitlement { Role = "Principal", LeaveType = "Sick Leave", TotalDays = 12 },
                    new LeaveEntitlement { Role = "Principal", LeaveType = "Casual Leave", TotalDays = 15 },
                    new LeaveEntitlement { Role = "Student", LeaveType = "Sick Leave", TotalDays = 7 },
                    new LeaveEntitlement { Role = "Student", LeaveType = "Casual Leave", TotalDays = 7 }
                };
                context.LeaveEntitlements.AddRange(entitlements);
                context.SaveChanges();
            }

            // Ensure we have pending leaves for testing dashboards
            if (anyTeacher != null && !await context.LeaveApplications.AnyAsync(l => l.Status == "Pending"))
            {
                context.LeaveApplications.Add(new LeaveApplication
                {
                    TeacherId = anyTeacher.TeacherId,
                    LeaveType = "Emergency Leave",
                    FromDate = DateTime.UtcNow.AddDays(15),
                    ToDate = DateTime.UtcNow.AddDays(16),
                    Reason = "Urgent Personal Matter (Seeded for Principal Test)",
                    Status = "Pending",
                    AppliedOn = DateTime.UtcNow
                });
                await context.SaveChangesAsync();
            }

            // --- DASHBOARD OVERHAUL SEEDING (Edward Thomas & Widgets) ---
            var edwardUser = await context.Users.FirstOrDefaultAsync(u => u.Email == "edward@school.com");
            if (edwardUser == null)
            {
                var stdRole = await context.Roles.FirstAsync(r => r.RoleName == "Student");
                edwardUser = new User
                {
                    FirstName = "Edward",
                    LastName = "Thomas",
                    Email = "edward@school.com",
                    RoleId = stdRole.RoleId,
                    PhoneNumber = "555-0331",
                    Dob = new DateTime(2015, 5, 20),
                    Gender = Gender.Male,
                    PasswordHash = "XohImNooBHFR0OVvjcYpJ3NgPQ1qq73WKhHvch0VQtg=", // "password"
                    IsActive = true
                };
                context.Users.Add(edwardUser);
                await context.SaveChangesAsync();
            } 
            else 
            {
                // Ensure password is correct even if user exists
                edwardUser.PasswordHash = "XohImNooBHFR0OVvjcYpJ3NgPQ1qq73WKhHvch0VQtg="; 
                if(!edwardUser.IsActive) edwardUser.IsActive = true;
                await context.SaveChangesAsync();
            }

                var demoBranch = await context.Branches.FirstAsync();
                var cls5A = await context.Classes.FirstAsync(c => c.ClassName == "Class 5");

                // --- SIBLING SEEDING ---
                var emmaUser = await context.Users.FirstOrDefaultAsync(u => u.Email == "emma@school.com");
                if (emmaUser == null)
                {
                    var stdRole = await context.Roles.FirstAsync(r => r.RoleName == "Student");
                    emmaUser = new User
                    {
                        FirstName = "Emma",
                        LastName = "Thomas",
                        Email = "emma@school.com",
                        RoleId = stdRole.RoleId,
                        PhoneNumber = "555-0332",
                        Dob = new DateTime(2017, 8, 10),
                        Gender = Gender.Female,
                        PasswordHash = "XohImNooBHFR0OVvjcYpJ3NgPQ1qq73WKhHvch0VQtg=", // "password"
                        IsActive = true
                    };
                    context.Users.Add(emmaUser);
                    await context.SaveChangesAsync();
                }

                var siblingGroupId = 1001; // Demo group ID
                
                var edwardStudent = await context.Students.FirstOrDefaultAsync(s => s.UserId == edwardUser.UserId);
                if (edwardStudent == null)
                {
                    edwardStudent = new Student 
                    { 
                        UserId = edwardUser.UserId, 
                        BranchId = demoBranch.BranchId, 
                        AdmissionDate = new DateTime(2025, 4, 4), 
                        SiblingGroupId = siblingGroupId,
                        RollNumber = "100035",
                        Category = "General",
                        Caste = "General",
                        MedicalHistory = "Student health Check up",
                        NationalId = "907896785",
                        LocalId = "0890678456",
                        BloodGroup = "A+",
                        House = "Blue",
                        Height = "4'5",
                        Weight = "40kg",
                        BankAcc = "8908906785",
                        FatherName = "Olivier Thomas",
                        FatherPhone = "98654646",
                        FatherOccupation = "Lawyer",
                        MotherName = "Caroline Thomas",
                        MotherPhone = "6598656",
                        MotherOccupation = "Teacher",
                        GuardianName = "Olivier Thomas",
                        GuardianEmail = "jason8@gmail.com",
                        GuardianRelation = "Father",
                        GuardianPhone = "98654646",
                        GuardianOccupation = "Lawyer",
                        GuardianAddress = "West Brooklyn",
                        TransportRoute = "Brooklyn West",
                        VehicleNo = "VH4584",
                        HostelName = "Boys Hostel 101",
                        HostelRoom = "B1"
                    };
                    context.Students.Add(edwardStudent);
                }
                else
                {
                    edwardStudent.SiblingGroupId = siblingGroupId;
                    edwardStudent.RollNumber = "100035";
                    edwardStudent.AdmissionDate = new DateTime(2025, 4, 4);
                    edwardStudent.Category = "General";
                    edwardStudent.Caste = "General";
                    edwardStudent.MedicalHistory = "Student health Check up";
                    edwardStudent.NationalId = "907896785";
                    edwardStudent.LocalId = "0890678456";
                    edwardStudent.BloodGroup = "A+";
                    edwardStudent.House = "Blue";
                    edwardStudent.Height = "4'5";
                    edwardStudent.Weight = "40kg";
                    edwardStudent.BankAcc = "8908906785";
                    edwardStudent.FatherName = "Olivier Thomas";
                    edwardStudent.FatherPhone = "98654646";
                    edwardStudent.FatherOccupation = "Lawyer";
                    edwardStudent.MotherName = "Caroline Thomas";
                    edwardStudent.MotherPhone = "6598656";
                    edwardStudent.MotherOccupation = "Teacher";
                    edwardStudent.GuardianName = "Olivier Thomas";
                    edwardStudent.GuardianEmail = "jason8@gmail.com";
                    edwardStudent.GuardianRelation = "Father";
                    edwardStudent.GuardianPhone = "98654646";
                    edwardStudent.GuardianOccupation = "Lawyer";
                    edwardStudent.GuardianAddress = "West Brooklyn";
                    edwardStudent.TransportRoute = "Brooklyn West";
                    edwardStudent.VehicleNo = "VH4584";
                    edwardStudent.HostelName = "Boys Hostel 101";
                    edwardStudent.HostelRoom = "B1";
                }

                var emmaStudent = await context.Students.FirstOrDefaultAsync(s => s.UserId == emmaUser.UserId);
                if (emmaStudent == null)
                {
                    emmaStudent = new Student { UserId = emmaUser.UserId, BranchId = demoBranch.BranchId, AdmissionDate = DateTime.UtcNow.AddYears(-1), SiblingGroupId = siblingGroupId };
                    context.Students.Add(emmaStudent);
                }
                else
                {
                    emmaStudent.SiblingGroupId = siblingGroupId;
                }
                await context.SaveChangesAsync();

                // Seed Enrollments for Edward and Emma
                if (!await context.Enrollments.AnyAsync(e => e.StudentId == edwardStudent.StudentId))
                {
                    context.Enrollments.Add(new Enrollment { StudentId = edwardStudent.StudentId, ClassId = cls5A.ClassId, EnrollmentDate = new DateTime(2025, 4, 1) });
                }
                if (emmaStudent != null && !await context.Enrollments.AnyAsync(e => e.StudentId == emmaStudent.StudentId))
                {
                    var cls4A = await context.Classes.FirstOrDefaultAsync(c => c.ClassName == "Class 4");
                    if (cls4A == null)
                    {
                        cls4A = new Class { ClassName = "Class 4", Section = "A", GradeLevel = 4 };
                        context.Classes.Add(cls4A);
                        await context.SaveChangesAsync();
                    }
                    context.Enrollments.Add(new Enrollment { StudentId = emmaStudent.StudentId, ClassId = cls4A.ClassId, EnrollmentDate = new DateTime(2025, 4, 1) });
                }
                
                var jackUser = await context.Users.FirstOrDefaultAsync(u => u.Email == "jack@school.com");
                if (jackUser == null)
                {
                    var stdRole = await context.Roles.FirstAsync(r => r.RoleName == "Student");
                    jackUser = new User
                    {
                        FirstName = "Jack",
                        LastName = "Thomas",
                        Email = "jack@school.com",
                        RoleId = stdRole.RoleId,
                        PhoneNumber = "555-0333",
                        Dob = new DateTime(2019, 11, 5),
                        Gender = Gender.Male,
                        PasswordHash = "XohImNooBHFR0OVvjcYpJ3NgPQ1qq73WKhHvch0VQtg=", // "password"
                        IsActive = true
                    };
                    context.Users.Add(jackUser);
                    await context.SaveChangesAsync();
                }

                var jackStudent = await context.Students.FirstOrDefaultAsync(s => s.UserId == jackUser.UserId);
                if (jackStudent == null)
                {
                    jackStudent = new Student { UserId = jackUser.UserId, BranchId = demoBranch.BranchId, AdmissionDate = DateTime.UtcNow, SiblingGroupId = siblingGroupId };
                    context.Students.Add(jackStudent);
                }
                else
                {
                    jackStudent.SiblingGroupId = siblingGroupId;
                }
                await context.SaveChangesAsync();

                if (!await context.Enrollments.AnyAsync(e => e.StudentId == jackStudent.StudentId))
                {
                    var cls1A = await context.Classes.FirstOrDefaultAsync(c => c.ClassName == "Class 1");
                    if (cls1A == null)
                    {
                        cls1A = new Class { ClassName = "Class 1", Section = "A", GradeLevel = 1 };
                        context.Classes.Add(cls1A);
                        await context.SaveChangesAsync();
                    }
                    context.Enrollments.Add(new Enrollment { StudentId = jackStudent.StudentId, ClassId = cls1A.ClassId, EnrollmentDate = DateTime.UtcNow });
                }
                await context.SaveChangesAsync();

                // Seed Behaviour for Edward
                if (!await context.StudentBehaviours.AnyAsync(b => b.StudentId == edwardStudent.StudentId))
                {
                    context.StudentBehaviours.AddRange(new List<StudentBehaviour>
                    {
                        new StudentBehaviour { StudentId = edwardStudent.StudentId, Title = "Respect others/property", Point = 10, Date = new DateTime(2025, 1, 12), Description = "Respect others/property.", AssignedBy = "Joe Black (9000)" },
                        new StudentBehaviour { StudentId = edwardStudent.StudentId, Title = "Harassment and bullying", Point = -10, Date = new DateTime(2025, 1, 12), Description = "If students report...", AssignedBy = "Joe Black (9000)" },
                        new StudentBehaviour { StudentId = edwardStudent.StudentId, Title = "Student Good Behaviour", Point = 20, Date = new DateTime(2025, 1, 10), Description = "Smile & have a good attitude...", AssignedBy = "Jason Sharlton (90006)" }
                    });
                    await context.SaveChangesAsync();
                }

                // 1. Subject Progress
                if (!await context.SubjectProgresses.AnyAsync(sp => sp.ClassId == cls5A.ClassId))
                {
                    var subjects = await context.Subjects.ToListAsync();
                    var progressData = new Dictionary<string, int>
                    {
                        { "English", 62 }, { "Hindi", 100 }, { "Math", 75 },
                        { "Science", 67 }, { "ICT", 67 } // Computer
                    };

                    foreach (var kvp in progressData)
                    {
                        var sub = subjects.FirstOrDefault(s => s.SubjectName == kvp.Key) ?? subjects.FirstOrDefault(s => s.SubjectName.Contains(kvp.Key));
                        if (sub != null)
                        {
                            context.SubjectProgresses.Add(new SubjectProgress { ClassId = cls5A.ClassId, SubjectId = sub.SubjectId, CompletionPercentage = kvp.Value });
                        }
                    }
                    // Add Drawing manually if missing
                    var drawingSub = subjects.FirstOrDefault(s => s.SubjectName == "Drawing");
                    if (drawingSub == null)
                    {
                         drawingSub = new Subject { SubjectName = "Drawing", Description = "Arts" };
                         context.Subjects.Add(drawingSub);
                         await context.SaveChangesAsync();
                         context.SubjectProgresses.Add(new SubjectProgress { ClassId = cls5A.ClassId, SubjectId = drawingSub.SubjectId, CompletionPercentage = 100 });
                    }
                    await context.SaveChangesAsync();
                }

                // 2. Visitors
                if (!await context.Visitors.AnyAsync())
                {
                    var visitors = new List<Visitor>
                    {
                        new Visitor { Name = "David Wilson", Purpose = "Curriculum Enrichment", VisitDate = DateTime.UtcNow.Date, StudentId = edwardStudent.StudentId }, // Today
                        new Visitor { Name = "Darren K. Hubbard", Purpose = "School Events", VisitDate = DateTime.UtcNow.AddDays(-5), StudentId = edwardStudent.StudentId },
                        new Visitor { Name = "David Wood", Purpose = "Student Meeting", VisitDate = DateTime.UtcNow.AddDays(-30), StudentId = edwardStudent.StudentId },
                        new Visitor { Name = "Bella McCallum", Purpose = "Parent Teacher Meeting", VisitDate = DateTime.UtcNow.AddDays(-60), StudentId = edwardStudent.StudentId }
                    };
                    context.Visitors.AddRange(visitors);
                    await context.SaveChangesAsync();
                }

                // 3. Book Loans (Library) - Specific User Request Scenarios
                if (!await context.BookLoans.AnyAsync(bl => bl.StudentId == edwardStudent.StudentId))
                {
                    var books = await context.Books.ToListAsync();
                    
                    // Ensure titles exist
                    var titles = new[] { 
                        "The Alchemist", "Clean Code", "Design Patterns", "Refactoring" 
                    };
                    
                    foreach(var title in titles) {
                         if(!books.Any(b => b.Title == title)) {
                              var newBook = new Book { Title = title, Author = "Demo Author", Category = "Education", ISBN = "000-"+title.Length, TotalCopies=5, AvailableCopies=5 };
                              context.Books.Add(newBook);
                         }
                    }
                    await context.SaveChangesAsync();
                    books = await context.Books.ToListAsync(); // Refresh

                    var bHasCopies = books.FirstOrDefault(b => b.Title == "The Alchemist");
                    var bOverdue = books.FirstOrDefault(b => b.Title == "Clean Code");
                    var bReturned1 = books.FirstOrDefault(b => b.Title == "Design Patterns");
                    var bReturned2 = books.FirstOrDefault(b => b.Title == "Refactoring");
                    
                    // 1. Issued and Passed Due Date (Overdue)
                    if (bOverdue != null) {
                        context.BookLoans.Add(new BookLoan { 
                            BookId = bOverdue.BookId, 
                            StudentId = edwardStudent.StudentId, 
                            LoanDate = DateTime.UtcNow.AddDays(-20), 
                            DueDate = DateTime.UtcNow.AddDays(-5), // Overdue by 5 days
                            Status = LoanStatus.Active 
                        });
                        bOverdue.AvailableCopies--;
                    }

                    // 2. Issued (Due Soon/Active)
                    if (bHasCopies != null) {
                         context.BookLoans.Add(new BookLoan { 
                            BookId = bHasCopies.BookId, 
                            StudentId = edwardStudent.StudentId, 
                            LoanDate = DateTime.UtcNow.AddDays(-2), 
                            DueDate = DateTime.UtcNow.AddDays(5), // Due in 5 days
                            Status = LoanStatus.Active 
                        });
                        bHasCopies.AvailableCopies--;
                    }

                    // 3. Issued and Returned
                    if (bReturned1 != null) {
                        context.BookLoans.Add(new BookLoan { 
                            BookId = bReturned1.BookId, 
                            StudentId = edwardStudent.StudentId, 
                            LoanDate = DateTime.UtcNow.AddDays(-30), 
                            DueDate = DateTime.UtcNow.AddDays(-20), 
                            Status = LoanStatus.Returned, 
                            ReturnDate = DateTime.UtcNow.AddDays(-22) 
                        });
                    }

                    // 4. Other Issued and Returned
                    if (bReturned2 != null) {
                         context.BookLoans.Add(new BookLoan { 
                            BookId = bReturned2.BookId, 
                            StudentId = edwardStudent.StudentId, 
                            LoanDate = DateTime.UtcNow.AddDays(-40), 
                            DueDate = DateTime.UtcNow.AddDays(-30), 
                            Status = LoanStatus.Returned, 
                            ReturnDate = DateTime.UtcNow.AddDays(-32) 
                        });
                    }

                    await context.SaveChangesAsync();
                }
                
                // 4. Assignments (Computer Homework)
                var computerSub = await context.Subjects.FirstOrDefaultAsync(s => s.SubjectName == "ICT");
                var teacher = await context.Teachers.FirstOrDefaultAsync();
                if (computerSub != null && teacher != null)
                {
                    var asm = new Assignment { 
                        ClassId = cls5A.ClassId, 
                        SubjectId = computerSub.SubjectId, 
                        TeacherId = teacher.TeacherId, 
                        Title = "Computer (00220)", 
                        Description = "Homework Date: 12/22/2025", 
                        DueDate = DateTime.UtcNow.AddDays(5) 
                    };
                    context.Assignments.Add(asm);
                    await context.SaveChangesAsync();

                    context.StudentAssignments.Add(new StudentAssignment 
                    { 
                        AssignmentId = asm.AssignmentId, 
                        StudentId = edwardStudent.StudentId, 
                        Status = "Submitted", 
                        SubmissionDate = DateTime.UtcNow 
                    });
                    await context.SaveChangesAsync();
                }

                // 5. Transport (Brooklyn West Route)
                if (!await context.Vehicles.AnyAsync())
                {
                    var vehicle = new Vehicle
                    {
                         VehicleNumber = "VH4584",
                         VehicleModel = "Ford CAB",
                         DriverName = "Jasper",
                         DriverLicense = "258714545",
                         DriverContact = "8521479630",
                         YearMade = 2015
                    };
                    context.Vehicles.Add(vehicle);
                    await context.SaveChangesAsync();

                    var route = new SchoolSys.API.Entities.Route
                    {
                        Title = "Brooklyn West",
                        VehicleId = vehicle.VehicleId
                    };
                    context.Routes.Add(route);
                    await context.SaveChangesAsync();


                    // Stops based on image
                    var stops = new List<RouteStop>
                    {
                         new RouteStop { RouteId = route.RouteId, StopName = "Brooklyn North", PickupTime = "11:00 AM", Distance = 20.0m, Order = 1 },
                         new RouteStop { RouteId = route.RouteId, StopName = "Brooklyn West", PickupTime = "11:30 AM", Distance = 10.0m, Order = 2 },
                         new RouteStop { RouteId = route.RouteId, StopName = "Brooklyn South", PickupTime = "12:15 PM", Distance = 20.0m, Order = 3 },
                         new RouteStop { RouteId = route.RouteId, StopName = "Brooklyn Central", PickupTime = "12:45 PM", Distance = 25.0m, Order = 4 },
                    };
                    context.RouteStops.AddRange(stops);
                    await context.SaveChangesAsync();
                }

                // --- CATCH-ALL ENROLLMENT SEEDING ---
                // Ensure EVERY student has at least one enrollment record
                var allStudents = await context.Students.Include(s => s.User).ToListAsync();
                var cls5 = await context.Classes.FirstOrDefaultAsync(c => c.ClassName == "Class 5") ?? await context.Classes.FirstOrDefaultAsync();
                
                if (cls5 != null)
                {
                    bool added = false;
                    foreach (var s in allStudents)
                    {
                        if (!await context.Enrollments.AnyAsync(e => e.StudentId == s.StudentId))
                        {
                            Console.WriteLine($"[Seeding] Adding default enrollment for student: {s.User?.FirstName} {s.User?.LastName} (ID: {s.StudentId})");
                            context.Enrollments.Add(new Enrollment 
                            { 
                                StudentId = s.StudentId, 
                                ClassId = cls5.ClassId, 
                                EnrollmentDate = DateTime.UtcNow.AddMonths(-6) 
                            });
                            added = true;
                        }
                    }
                    if (added) await context.SaveChangesAsync();
                }

                // Seed Schedules for all classes (at the very end to catch all created classes)
                var allClasses = await context.Classes.ToListAsync();
                foreach (var cls in allClasses)
                {
                    await SeedClassSchedule(context, cls);
                }

                Console.WriteLine("[Seeding] Database initialization completed successfully.");

                // Seed Student Subject Choices
                if (!await context.StudentSubjects.AnyAsync())
                {
                    var students = await context.Students.ToListAsync();
                    var subjects = await context.Subjects.Where(s => s.IsOptional).ToListAsync();
                    
                    if (students.Count > 0 && subjects.Count > 0)
                    {
                        Console.WriteLine($"[Seeding] Assigning optional subjects to {students.Count} students...");
                        // Assign different subjects to different students
                        for (int i = 0; i < students.Count; i++)
                        {
                            var subject = subjects[i % subjects.Count];
                            context.StudentSubjects.Add(new StudentSubject
                            {
                                StudentId = students[i].StudentId,
                                SubjectId = subject.SubjectId,
                                CreatedAt = DateTime.UtcNow
                            });
                        }
                        await context.SaveChangesAsync();
                    }
                }
            }

        private static async Task SeedClassSchedule(ApplicationDbContext context, Class classObj)
        {
            Console.WriteLine($"[Seeding] Checking schedule for Class: {classObj.ClassName} {classObj.Section} (ID: {classObj.ClassId})");
            // Seed Sessions
            if (!await context.Sessions.AnyAsync(s => s.ClassId == classObj.ClassId))
            {
                Console.WriteLine($"[Seeding] Seeding sessions for Class: {classObj.ClassId}");
                var sessionNames = new[] { "Period 1", "Period 2", "Period 3", "Period 4", "Period 5", "Period 6", "Period 7", "Period 8" };
                var startHour = 9;

                for (int i = 0; i < sessionNames.Length; i++)
                {
                    context.Sessions.Add(new Session
                    {
                        ClassId = classObj.ClassId,
                        SessionName = sessionNames[i],
                        SessionOrder = i + 1,
                        StartTime = new TimeSpan(startHour + i, 0, 0),
                        EndTime = new TimeSpan(startHour + i, 40, 0),
                        IsActive = true
                    });
                }
                await context.SaveChangesAsync();
            }
            else 
            {
                 Console.WriteLine($"[Seeding] Sessions already exist for Class: {classObj.ClassId}");
            }

            // Get sessions for timetable seeding
            var sessions = await context.Sessions
                .Where(s => s.ClassId == classObj.ClassId)
                .OrderBy(s => s.SessionOrder)
                .ToListAsync();

            // Seed Timetable
            var existingTimetableCount = await context.Timetables.CountAsync(t => t.ClassId == classObj.ClassId);
            if (existingTimetableCount == 0 || existingTimetableCount < (sessions.Count * 5))
            {
                if (existingTimetableCount > 0)
                {
                    Console.WriteLine($"[Seeding] Timetable for Class {classObj.ClassId} is incomplete ({existingTimetableCount} entries). Re-seeding...");
                    var entries = await context.Timetables.Where(t => t.ClassId == classObj.ClassId).ToListAsync();
                    context.Timetables.RemoveRange(entries);
                    await context.SaveChangesAsync();
                }

                var subjects = await context.Subjects.ToListAsync();
                var teachers = await context.Teachers.ToListAsync();
                
                Console.WriteLine($"[Seeding] Timetable missing for Class: {classObj.ClassId}. Subjects: {subjects.Count}, Teachers: {teachers.Count}, Sessions: {sessions.Count}");

                if (subjects.Count < 5) {
                    Console.WriteLine($"[Seeding] Skipping timetable for Class {classObj.ClassId} - too few subjects");
                    return; 
                }
                if (teachers.Count == 0) {
                    Console.WriteLine($"[Seeding] Skipping timetable for Class {classObj.ClassId} - no teachers");
                    return;
                }
                
                var coreSubjects = subjects.Where(s => !s.IsOptional).ToList();
                var optionalSubjects = subjects.Where(s => s.IsOptional).ToList();
                
                Console.WriteLine($"[Seeding] Generating timetable entries for Class: {classObj.ClassId}. Core: {coreSubjects.Count}, Optional: {optionalSubjects.Count}");

                var scheduleDays = new[] { DayOfWeek.Monday, DayOfWeek.Tuesday, DayOfWeek.Wednesday, DayOfWeek.Thursday, DayOfWeek.Friday };

                var random = new Random(classObj.ClassId); 
                foreach (var day in scheduleDays)
                {
                    // Rotate core subjects
                    var dailyCore = coreSubjects.OrderBy(s => random.Next()).ToList();
                    
                    for (int i = 0; i < sessions.Count; i++)
                    {
                        var session = sessions[i];

                        // Let's make Period 4 (index 3) the optional language slot
                        if (i == 3 && optionalSubjects.Count > 0)
                        {
                            foreach (var optSubject in optionalSubjects)
                            {
                                var teacher = teachers[(optSubject.SubjectId + classObj.ClassId) % teachers.Count];
                                context.Timetables.Add(new Timetable
                                {
                                    ClassId = classObj.ClassId,
                                    SubjectId = optSubject.SubjectId,
                                    TeacherId = teacher.TeacherId,
                                    SessionId = session.SessionId,
                                    DayOfWeek = day,
                                    IsOptional = true
                                });
                            }
                        }
                        else
                        {
                            var subject = dailyCore[i % dailyCore.Count];
                            var teacher = teachers[(subject.SubjectId + classObj.ClassId) % teachers.Count];

                            context.Timetables.Add(new Timetable
                            {
                                ClassId = classObj.ClassId,
                                SubjectId = subject.SubjectId,
                                TeacherId = teacher.TeacherId,
                                SessionId = session.SessionId,
                                DayOfWeek = day,
                                IsOptional = false
                            });
                        }
                    }
                }
                await context.SaveChangesAsync();
                Console.WriteLine($"[Seeding] Successfully seeded timetable for Class {classObj.ClassId}");
            }
            else 
            {
                 Console.WriteLine($"[Seeding] Timetable already exists for Class: {classObj.ClassId} ({existingTimetableCount} entries)");
            }
        }
    }
}
