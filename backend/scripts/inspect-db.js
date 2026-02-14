#!/usr/bin/env node

/**
 * NeonDB Database Inspector
 * 
 * Detailed inspection of database contents
 */

const { PrismaClient } = require('@prisma/client');
const { loadEnvironment } = require('./load-env');

// Load environment variables
loadEnvironment();

const prisma = new PrismaClient();

async function inspectDatabase() {
  console.log('🔍 NeonDB Database Inspection');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('');

  try {
    await prisma.$connect();
    console.log('✅ Connected to NeonDB');
    console.log('');

    // Database info
    const dbInfo = await prisma.$queryRaw`SELECT version();`;
    console.log('📊 Database Info:');
    console.log(`   PostgreSQL Version: ${dbInfo[0].version.split(' ')[1]}`);
    console.log('');

    // Departments
    console.log('🏢 DEPARTMENTS:');
    const departments = await prisma.department.findMany({
      select: { id: true, name: true, code: true, is_active: true }
    });
    departments.forEach(dept => {
      console.log(`   • ${dept.code.padEnd(10)} - ${dept.name} ${dept.is_active ? '✅' : '❌'}`);
    });
    console.log('');

    // Students
    console.log('👨‍🎓 STUDENTS:');
    const students = await prisma.student.findMany({
      select: {
        urn: true,
        first_name: true,
        last_name: true,
        email: true,
        is_verified: true,
        profile_completion: true,
        department: { select: { code: true } }
      }
    });
    students.forEach(student => {
      const status = student.is_verified ? '✅ Verified' : '⏳ Pending';
      console.log(`   • ${student.urn} - ${student.first_name} ${student.last_name}`);
      console.log(`     Email: ${student.email}`);
      console.log(`     Dept: ${student.department.code} | Profile: ${student.profile_completion}% | ${status}`);
      console.log('');
    });

    // Recruiters
    console.log('🏢 RECRUITERS:');
    const recruiters = await prisma.recruiter.findMany({
      select: {
        company_name: true,
        email: true,
        status: true,
        poc_name: true,
        industry: true
      }
    });
    recruiters.forEach(recruiter => {
      const statusEmoji = {
        'DRAFT': '📝',
        'PENDING_APPROVAL': '⏳',
        'APPROVED': '✅',
        'REJECTED': '❌'
      }[recruiter.status] || '❓';
      console.log(`   ${statusEmoji} ${recruiter.company_name}`);
      console.log(`     Email: ${recruiter.email}`);
      console.log(`     POC: ${recruiter.poc_name || 'N/A'} | Industry: ${recruiter.industry || 'N/A'}`);
      console.log(`     Status: ${recruiter.status}`);
      console.log('');
    });

    // TPO Admins
    console.log('👔 TPO ADMINS:');
    const admins = await prisma.tPOAdmin.findMany({
      select: { name: true, email: true, mobile: true, is_first_login: true }
    });
    admins.forEach(admin => {
      console.log(`   • ${admin.name}`);
      console.log(`     Email: ${admin.email} | Mobile: ${admin.mobile}`);
      console.log(`     First Login: ${admin.is_first_login ? 'Yes' : 'No'}`);
      console.log('');
    });

    // TPO Dept
    console.log('🏫 TPO DEPARTMENT STAFF:');
    const deptStaff = await prisma.tPODept.findMany({
      select: {
        name: true,
        email: true,
        mobile: true,
        is_active: true,
        department: { select: { name: true, code: true } }
      }
    });
    deptStaff.forEach(staff => {
      const status = staff.is_active ? '✅ Active' : '❌ Inactive';
      console.log(`   • ${staff.name} (${staff.department.code})`);
      console.log(`     Email: ${staff.email} | Mobile: ${staff.mobile}`);
      console.log(`     Department: ${staff.department.name} | ${status}`);
      console.log('');
    });

    // Job Postings
    console.log('💼 JOB POSTINGS:');
    const jobs = await prisma.jobPosting.findMany({
      select: {
        job_posting_number: true,
        job_title: true,
        employment_type: true,
        total_ctc: true,
        status: true,
        application_deadline: true,
        recruiter: { select: { company_name: true } }
      }
    });
    jobs.forEach(job => {
      const statusEmoji = {
        'DRAFT': '📝',
        'PENDING_APPROVAL': '⏳',
        'ACTIVE': '✅',
        'CLOSED': '🔒',
        'REJECTED': '❌'
      }[job.status] || '❓';
      console.log(`   ${statusEmoji} ${job.job_posting_number} - ${job.job_title}`);
      console.log(`     Company: ${job.recruiter.company_name}`);
      console.log(`     Type: ${job.employment_type} | CTC: ₹${job.total_ctc.toLocaleString()}`);
      console.log(`     Status: ${job.status} | Deadline: ${job.application_deadline.toLocaleDateString()}`);
      console.log('');
    });

    // Database size
    const sizeQuery = await prisma.$queryRaw`
      SELECT 
        pg_size_pretty(pg_database_size(current_database())) as size
    `;
    console.log('💾 DATABASE SIZE:');
    console.log(`   Total Size: ${sizeQuery[0].size}`);
    console.log('');

    // Table sizes
    const tableSizes = await prisma.$queryRaw`
      SELECT 
        schemaname,
        tablename,
        pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
        pg_total_relation_size(schemaname||'.'||tablename) AS size_bytes
      FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY size_bytes DESC
      LIMIT 10;
    `;
    console.log('📊 TOP 10 LARGEST TABLES:');
    tableSizes.forEach((table, index) => {
      console.log(`   ${(index + 1).toString().padStart(2, ' ')}. ${table.tablename.padEnd(30)} - ${table.size}`);
    });
    console.log('');

    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ Database inspection complete!');

  } catch (error) {
    console.error('');
    console.error('❌ Database inspection failed:', error.message);
    console.error('');
    if (error.code) {
      console.error(`Error Code: ${error.code}`);
    }
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

inspectDatabase();
