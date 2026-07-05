import { db } from '../../../lib/database';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get authenticated session
    const session = await getServerSession(req, res, authOptions);

    if (!session || !session.user) {
      console.log('No session in dashboard API');
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check role
    if (session.user.role !== 'student') {
      return res.status(403).json({ error: 'Forbidden - Not a student' });
    }

    // Get userId from query or session
    const userId = parseInt(req.query.userId || session.user.id, 10);

    // Verify the user is accessing their own data
    if (
      session.user.id.toString() !== userId.toString() &&
      session.user.role !== 'admin'
    ) {
      return res
        .status(403)
        .json({ error: 'Forbidden - Cannot access other user data' });
    }

    // Fetch student with relationships using new database helper
    const student = await db.student.findUnique({
      where: { id: userId },
      include: {
        department: true,
        class: true,
        section: true,
      },
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Get student's attendance records
    const attendanceRecords = await db.attendance.findMany({
      where: { studentId: userId },
      include: {
        schedule: true,
      },
    });

    // Calculate attendance statistics
    const totalClasses = attendanceRecords.length;
    const presentClasses = attendanceRecords.filter(
      (record) => record.status === 'present'
    ).length;
    const attendancePercentage =
      totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0;

    // Get recent attendance (last 5 records)
    const recentAttendance = attendanceRecords
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    // Return dashboard data
    return res.status(200).json({
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        department: student.department?.name || 'N/A',
        class: student.class?.name || 'N/A',
        section: student.section?.name || 'N/A',
      },
      attendance: {
        totalClasses,
        presentClasses,
        absentClasses: totalClasses - presentClasses,
        attendancePercentage: Math.round(attendancePercentage * 100) / 100,
      },
      recentAttendance: recentAttendance.map((record) => ({
        id: record.id,
        date: record.date,
        status: record.status,
        course: record.schedule?.course || 'Unknown Course',
      })),
    });
  } catch (error) {
    console.error('Error in student dashboard:', error);
    return res.status(500).json({
      error: 'Internal server error',
      details: error.message,
    });
  }
}
