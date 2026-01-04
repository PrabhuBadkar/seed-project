import { PrismaClient, Gender, Category, RecruiterStatus, CompanySize, EmploymentType, WorkMode, JobStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...\n');

  // Clear existing data (in reverse order of dependencies)
  console.log('🧹 Clearing existing data...');
  await prisma.notification.deleteMany();
  await prisma.oTP.deleteMany();
  await prisma.applicationRound.deleteMany();
  await prisma.jobApplication.deleteMany();
  await prisma.jobPosting.deleteMany();
  await prisma.verificationRequest.deleteMany();
  await prisma.document.deleteMany();
  await prisma.resume.deleteMany();
  await prisma.studentCertification.deleteMany();
  await prisma.studentExperience.deleteMany();
  await prisma.studentProject.deleteMany();
  await prisma.studentSkill.deleteMany();
  await prisma.studentEducation.deleteMany();
  await prisma.student.deleteMany();
  await prisma.recruiter.deleteMany();
  await prisma.tPODept.deleteMany();
  await prisma.tPOAdmin.deleteMany();
  await prisma.department.deleteMany();
  console.log('✅ Existing data cleared\n');

  // 1. Create Departments
  console.log('📚 Creating departments...');
  const departments = await Promise.all([
    prisma.department.create({
      data: {
        name: 'Computer Science & Engineering',
        code: 'CSE',
        is_active: true,
      },
    }),
    prisma.department.create({
      data: {
        name: 'Information Technology',
        code: 'IT',
        is_active: true,
      },
    }),
    prisma.department.create({
      data: {
        name: 'Electronics & Communication',
        code: 'ECE',
        is_active: true,
      },
    }),
    prisma.department.create({
      data: {
        name: 'Mechanical Engineering',
        code: 'ME',
        is_active: true,
      },
    }),
    prisma.department.create({
      data: {
        name: 'Civil Engineering',
        code: 'CE',
        is_active: true,
      },
    }),
    prisma.department.create({
      data: {
        name: 'Electrical Engineering',
        code: 'EE',
        is_active: true,
      },
    }),
  ]);
  console.log(`✅ Created ${departments.length} departments\n`);

  // 2. Create TPO Admin
  console.log('👨‍💼 Creating TPO Admin...');
  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  const tpoAdmin = await prisma.tPOAdmin.create({
    data: {
      name: 'Dr. Rajesh Kumar',
      email: 'tpo.admin@college.edu',
      mobile: '9876543210',
      password_hash: hashedPassword,
      is_first_login: false,
    },
  });
  console.log(`✅ Created TPO Admin: ${tpoAdmin.email}\n`);

  // 3. Create TPO Dept Coordinators
  console.log('👥 Creating TPO Department Coordinators...');
  const tpoDepts = await Promise.all([
    prisma.tPODept.create({
      data: {
        name: 'Prof. Amit Sharma',
        email: 'tpo.cse@college.edu',
        mobile: '9876543211',
        password_hash: hashedPassword,
        department_id: departments[0].id, // CSE
        employee_id: 'EMP001',
        is_first_login: false,
      },
    }),
    prisma.tPODept.create({
      data: {
        name: 'Prof. Priya Patel',
        email: 'tpo.it@college.edu',
        mobile: '9876543212',
        password_hash: hashedPassword,
        department_id: departments[1].id, // IT
        employee_id: 'EMP002',
        is_first_login: false,
      },
    }),
  ]);
  console.log(`✅ Created ${tpoDepts.length} TPO Dept Coordinators\n`);

  // 4. Create Students
  console.log('🎓 Creating students...');
  
  // Student 1: Fully verified (100%)
  const student1 = await prisma.student.create({
    data: {
      urn: '2021CSE001',
      email: 'john.doe@student.college.edu',
      mobile: '9876543220',
      password_hash: hashedPassword,
      first_name: 'John',
      last_name: 'Doe',
      father_name: 'Richard Doe',
      mother_name: 'Mary Doe',
      date_of_birth: new Date('2002-05-15'),
      gender: Gender.MALE,
      category: Category.GENERAL,
      pwd: false,
      address: '123 Main Street, Mumbai, Maharashtra',
      department_id: departments[0].id, // CSE
      degree: 'B.Tech',
      year_of_admission: 2021,
      expected_year_of_passing: 2025,
      current_year: 4,
      profile_completion: 100.0,
      is_verified: true,
      verified_at: new Date(),
      verified_by_id: tpoDepts[0].id,
    },
  });

  // Create education for student1
  await prisma.studentEducation.create({
    data: {
      student_id: student1.id,
      ssc_board: 'Maharashtra State Board',
      ssc_school: 'ABC High School',
      ssc_year_of_passing: 2018,
      ssc_percentage: 85.5,
      hsc_stream: 'Science',
      hsc_board: 'Maharashtra State Board',
      hsc_school: 'XYZ Junior College',
      hsc_year_of_passing: 2020,
      hsc_percentage: 88.2,
      current_cgpa: 8.5,
      current_backlogs: 0,
      year_wise_marksheets: [
        { year: 1, semester: 1, sgpa: 8.2, cgpa: 8.2, backlogs: 0 },
        { year: 1, semester: 2, sgpa: 8.4, cgpa: 8.3, backlogs: 0 },
        { year: 2, semester: 1, sgpa: 8.6, cgpa: 8.4, backlogs: 0 },
        { year: 2, semester: 2, sgpa: 8.7, cgpa: 8.5, backlogs: 0 },
      ],
    },
  });

  // Student 2: Partially verified (60%)
  const student2 = await prisma.student.create({
    data: {
      urn: '2021IT001',
      email: 'jane.smith@student.college.edu',
      mobile: '9876543221',
      password_hash: hashedPassword,
      first_name: 'Jane',
      last_name: 'Smith',
      father_name: 'Robert Smith',
      mother_name: 'Linda Smith',
      date_of_birth: new Date('2002-08-20'),
      gender: Gender.FEMALE,
      category: Category.OBC,
      pwd: false,
      address: '456 Park Avenue, Pune, Maharashtra',
      department_id: departments[1].id, // IT
      degree: 'B.Tech',
      year_of_admission: 2021,
      expected_year_of_passing: 2025,
      current_year: 4,
      profile_completion: 60.0,
      is_verified: false,
    },
  });

  await prisma.studentEducation.create({
    data: {
      student_id: student2.id,
      ssc_board: 'CBSE',
      ssc_school: 'Delhi Public School',
      ssc_year_of_passing: 2018,
      ssc_percentage: 90.0,
      hsc_stream: 'Science',
      hsc_board: 'CBSE',
      hsc_school: 'Delhi Public School',
      hsc_year_of_passing: 2020,
      hsc_percentage: 92.5,
      current_cgpa: 9.0,
      current_backlogs: 0,
    },
  });

  // Student 3: Unverified (30%)
  const student3 = await prisma.student.create({
    data: {
      urn: '2021CSE002',
      email: 'mike.johnson@student.college.edu',
      mobile: '9876543222',
      password_hash: hashedPassword,
      first_name: 'Mike',
      last_name: 'Johnson',
      department_id: departments[0].id, // CSE
      profile_completion: 30.0,
      is_verified: false,
    },
  });

  console.log(`✅ Created 3 students\n`);

  // 5. Create Recruiters
  console.log('🏢 Creating recruiters...');
  
  const recruiter1 = await prisma.recruiter.create({
    data: {
      email: 'hr@techcorp.com',
      password_hash: hashedPassword,
      company_name: 'TechCorp Solutions',
      company_website: 'https://techcorp.com',
      industry: 'Information Technology',
      company_size: CompanySize.LARGE_201_500,
      headquarters_city: 'Bangalore',
      headquarters_state: 'Karnataka',
      headquarters_country: 'India',
      year_established: 2010,
      gst_number: '29ABCDE1234F1Z5',
      cin_number: 'U72900KA2010PTC123456',
      pan_number: 'ABCDE1234F',
      poc_name: 'Sarah Williams',
      poc_designation: 'HR Manager',
      poc_department: 'Human Resources',
      poc_mobile: '9876543230',
      status: RecruiterStatus.APPROVED,
      approved_at: new Date(),
      approved_by_id: tpoAdmin.id,
    },
  });

  const recruiter2 = await prisma.recruiter.create({
    data: {
      email: 'careers@innovate.com',
      password_hash: hashedPassword,
      company_name: 'Innovate Labs',
      company_website: 'https://innovatelabs.com',
      industry: 'Software Development',
      company_size: CompanySize.MEDIUM_51_200,
      headquarters_city: 'Hyderabad',
      headquarters_state: 'Telangana',
      headquarters_country: 'India',
      year_established: 2015,
      gst_number: '36FGHIJ5678K1L9',
      cin_number: 'U72900TG2015PTC234567',
      pan_number: 'FGHIJ5678K',
      poc_name: 'David Brown',
      poc_designation: 'Talent Acquisition Lead',
      poc_department: 'Recruitment',
      poc_mobile: '9876543231',
      status: RecruiterStatus.APPROVED,
      approved_at: new Date(),
      approved_by_id: tpoAdmin.id,
    },
  });

  console.log(`✅ Created 2 recruiters\n`);

  // 6. Create Job Postings
  console.log('💼 Creating job postings...');
  
  const job1 = await prisma.jobPosting.create({
    data: {
      job_posting_number: '001-2024',
      recruiter_id: recruiter1.id,
      job_title: 'Software Development Engineer',
      employment_type: EmploymentType.FULL_TIME,
      job_description: 'We are looking for talented software engineers to join our team.',
      key_responsibilities: 'Develop and maintain web applications, collaborate with cross-functional teams.',
      required_qualifications: 'B.Tech in CSE/IT with strong programming skills.',
      required_skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
      preferred_skills: ['TypeScript', 'AWS', 'Docker'],
      work_mode: WorkMode.HYBRID,
      work_city: 'Bangalore',
      work_state: 'Karnataka',
      work_country: 'India',
      min_cgpa: 7.0,
      max_backlogs: 2,
      allowed_branches: ['CSE', 'IT'],
      graduation_years: [2024, 2025],
      eligible_degrees: ['B.Tech'],
      total_ctc: 8.5,
      base_salary: 7.0,
      variable_pay: 1.5,
      total_rounds: 3,
      round_details: [
        { round_number: 1, round_name: 'Online Assessment', round_type: 'ONLINE_TEST', duration: '90 minutes' },
        { round_number: 2, round_name: 'Technical Interview', round_type: 'INTERVIEW', duration: '60 minutes' },
        { round_number: 3, round_name: 'HR Interview', round_type: 'INTERVIEW', duration: '30 minutes' },
      ],
      number_of_openings: 10,
      application_deadline: new Date('2024-12-31'),
      status: JobStatus.ACTIVE,
      approved_at: new Date(),
      approved_by_id: tpoAdmin.id,
    },
  });

  const job2 = await prisma.jobPosting.create({
    data: {
      job_posting_number: '002-2024',
      recruiter_id: recruiter2.id,
      job_title: 'Full Stack Developer',
      employment_type: EmploymentType.FULL_TIME,
      job_description: 'Join our innovative team to build cutting-edge web applications.',
      required_qualifications: 'B.Tech in CSE/IT/ECE with good academic record.',
      required_skills: ['Python', 'Django', 'React', 'PostgreSQL'],
      preferred_skills: ['Redis', 'Celery', 'GraphQL'],
      work_mode: WorkMode.REMOTE,
      work_city: 'Hyderabad',
      work_state: 'Telangana',
      work_country: 'India',
      min_cgpa: 7.5,
      max_backlogs: 1,
      allowed_branches: ['CSE', 'IT', 'ECE'],
      graduation_years: [2024, 2025],
      eligible_degrees: ['B.Tech'],
      total_ctc: 10.0,
      base_salary: 8.5,
      variable_pay: 1.5,
      total_rounds: 4,
      round_details: [
        { round_number: 1, round_name: 'Coding Challenge', round_type: 'ONLINE_TEST', duration: '120 minutes' },
        { round_number: 2, round_name: 'Technical Round 1', round_type: 'INTERVIEW', duration: '60 minutes' },
        { round_number: 3, round_name: 'Technical Round 2', round_type: 'INTERVIEW', duration: '60 minutes' },
        { round_number: 4, round_name: 'HR Round', round_type: 'INTERVIEW', duration: '30 minutes' },
      ],
      number_of_openings: 5,
      application_deadline: new Date('2024-12-31'),
      status: JobStatus.ACTIVE,
      approved_at: new Date(),
      approved_by_id: tpoAdmin.id,
    },
  });

  console.log(`✅ Created 2 job postings\n`);

  // Summary
  console.log('📊 Seeding Summary:');
  console.log(`   ✅ Departments: ${departments.length}`);
  console.log(`   ✅ TPO Admin: 1`);
  console.log(`   ✅ TPO Dept Coordinators: ${tpoDepts.length}`);
  console.log(`   ✅ Students: 3`);
  console.log(`   ✅ Recruiters: 2`);
  console.log(`   ✅ Job Postings: 2`);
  console.log('\n🎉 Database seeding completed successfully!\n');

  // Print login credentials
  console.log('🔑 Login Credentials:');
  console.log('\n📌 TPO Admin:');
  console.log(`   Email: tpo.admin@college.edu`);
  console.log(`   Password: Admin@123`);
  console.log('\n📌 TPO Dept (CSE):');
  console.log(`   Email: tpo.cse@college.edu`);
  console.log(`   Password: Admin@123`);
  console.log('\n📌 Student (Verified):');
  console.log(`   URN: 2021CSE001`);
  console.log(`   Email: john.doe@student.college.edu`);
  console.log(`   Password: Admin@123`);
  console.log('\n📌 Recruiter:');
  console.log(`   Email: hr@techcorp.com`);
  console.log(`   Password: Admin@123\n`);
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
