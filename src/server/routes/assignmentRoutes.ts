import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/connection.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Helper to check if user is teacher or admin
const isTeacherOrAdmin = (user: any) => {
    return user.role === 'teacher' || user.role === 'admin' || user.isAdmin;
};

// POST /api/assignments - Create a new assignment (Teacher/Admin only)
router.post('/', protect, async (req, res) => {
    if (!isTeacherOrAdmin(req.user)) {
        return res.status(403).json({ error: 'Only teachers and admins can create assignments' });
    }

    const {
        title,
        description,
        game_id,
        course_id,
        lesson_id,
        due_date,
        passing_score,
        max_attempts,
        student_ids
    } = req.body;

    if (!title || !game_id) {
        return res.status(400).json({ error: 'Title and game_id are required' });
    }

    try {
        // Verify game exists
        const game = db.prepare('SELECT * FROM games WHERE id = ?').get(game_id);
        if (!game) {
            return res.status(404).json({ error: 'Game not found' });
        }

        const assignmentId = uuidv4();

        db.prepare(`
            INSERT INTO assignments (
                id, title, description, game_id, course_id, lesson_id, teacher_id,
                due_date, passing_score, max_attempts, is_published, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
        `).run(
            assignmentId,
            title,
            description || null,
            game_id,
            course_id || null,
            lesson_id || null,
            req.user.id,
            due_date || null,
            passing_score || 70,
            max_attempts || 3,
            new Date().toISOString()
        );

        // If student_ids provided, assign to those students
        if (student_ids && Array.isArray(student_ids) && student_ids.length > 0) {
            const stmt = db.prepare(`
                INSERT INTO assignment_students (id, assignment_id, student_id, status, created_at)
                VALUES (?, ?, ?, 'assigned', ?)
            `);

            for (const studentId of student_ids) {
                stmt.run(uuidv4(), assignmentId, studentId, new Date().toISOString());
            }
        }

        const assignment = db.prepare('SELECT * FROM assignments WHERE id = ?').get(assignmentId);

        res.status(201).json({ assignment });
    } catch (error) {
        console.error('Create assignment error:', error);
        res.status(500).json({ error: 'Failed to create assignment' });
    }
});

// GET /api/assignments - Get all assignments for teacher
router.get('/', protect, async (req, res) => {
    if (!isTeacherOrAdmin(req.user)) {
        return res.status(403).json({ error: 'Only teachers and admins can view all assignments' });
    }

    try {
        const assignments = db.prepare(`
            SELECT assignments.*, games.title as game_title
            FROM assignments
            JOIN games ON assignments.game_id = games.id
            WHERE assignments.teacher_id = ?
            ORDER BY assignments.created_at DESC
        `).all(req.user.id);

        // Get submission counts for each assignment
        const assignmentsWithStats = assignments.map((assignment: any) => {
            const submissionStats = db.prepare(`
                SELECT
                    COUNT(*) as total_students,
                    SUM(CASE WHEN status = 'submitted' OR status = 'graded' THEN 1 ELSE 0 END) as submitted,
                    SUM(CASE WHEN status = 'graded' THEN 1 ELSE 0 END) as graded
                FROM assignment_students
                WHERE assignment_id = ?
            `).get(assignment.id) as any;

            return {
                ...assignment,
                stats: submissionStats
            };
        });

        res.json({ assignments: assignmentsWithStats });
    } catch (error) {
        console.error('Fetch assignments error:', error);
        res.status(500).json({ error: 'Failed to fetch assignments' });
    }
});

// GET /api/assignments/:id - Get single assignment details
router.get('/:id', protect, async (req, res) => {
    try {
        const assignment = db.prepare(`
            SELECT assignments.*, games.title as game_title, games.template_id, games.config_json
            FROM assignments
            JOIN games ON assignments.game_id = games.id
            WHERE assignments.id = ?
        `).get(req.params.id) as any;

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        // Check authorization
        const isStudent = req.user.role === 'student';
        const isTeacherOrOwner = assignment.teacher_id === req.user.id || req.user.isAdmin;

        if (!isStudent && !isTeacherOrOwner) {
            return res.status(403).json({ error: 'Not authorized to view this assignment' });
        }

        // If student, get their specific assignment status
        if (isStudent) {
            const studentAssignment = db.prepare(`
                SELECT * FROM assignment_students
                WHERE assignment_id = ? AND student_id = ?
            `).get(req.params.id, req.user.id);

            if (!studentAssignment) {
                return res.status(403).json({ error: 'This assignment is not assigned to you' });
            }

            res.json({ assignment, studentAssignment });
        } else {
            // If teacher, get all student submissions
            const submissions = db.prepare(`
                SELECT assignment_students.*, users.username, users.email
                FROM assignment_students
                JOIN users ON assignment_students.student_id = users.id
                WHERE assignment_students.assignment_id = ?
                ORDER BY assignment_students.submitted_at DESC
            `).all(req.params.id);

            res.json({ assignment, submissions });
        }
    } catch (error) {
        console.error('Fetch assignment error:', error);
        res.status(500).json({ error: 'Failed to fetch assignment' });
    }
});

// PATCH /api/assignments/:id - Update assignment (Teacher/Owner or Admin)
router.patch('/:id', protect, async (req, res) => {
    const { title, description, due_date, passing_score, max_attempts, is_published } = req.body;

    try {
        const assignment = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id) as any;

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        if (assignment.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to update this assignment' });
        }

        const updates: string[] = [];
        const params: any[] = [];

        if (title !== undefined) {
            updates.push('title = ?');
            params.push(title);
        }

        if (description !== undefined) {
            updates.push('description = ?');
            params.push(description);
        }

        if (due_date !== undefined) {
            updates.push('due_date = ?');
            params.push(due_date);
        }

        if (passing_score !== undefined) {
            updates.push('passing_score = ?');
            params.push(passing_score);
        }

        if (max_attempts !== undefined) {
            updates.push('max_attempts = ?');
            params.push(max_attempts);
        }

        if (is_published !== undefined) {
            updates.push('is_published = ?');
            params.push(is_published ? 1 : 0);
        }

        params.push(req.params.id);

        db.prepare(`UPDATE assignments SET ${updates.join(', ')} WHERE id = ?`).run(...params);

        const updatedAssignment = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id);
        res.json({ assignment: updatedAssignment });
    } catch (error) {
        console.error('Update assignment error:', error);
        res.status(500).json({ error: 'Failed to update assignment' });
    }
});

// DELETE /api/assignments/:id - Delete assignment (Teacher/Owner or Admin)
router.delete('/:id', protect, async (req, res) => {
    try {
        const assignment = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id) as any;

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        if (assignment.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to delete this assignment' });
        }

        db.prepare('DELETE FROM assignments WHERE id = ?').run(req.params.id);
        res.json({ message: 'Assignment deleted successfully' });
    } catch (error) {
        console.error('Delete assignment error:', error);
        res.status(500).json({ error: 'Failed to delete assignment' });
    }
});

// POST /api/assignments/:id/assign-students - Assign to students (Teacher/Owner or Admin)
router.post('/:id/assign-students', protect, async (req, res) => {
    const { student_ids } = req.body;

    if (!student_ids || !Array.isArray(student_ids)) {
        return res.status(400).json({ error: 'student_ids array is required' });
    }

    try {
        const assignment = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id) as any;

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        if (assignment.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to assign this assignment' });
        }

        const stmt = db.prepare(`
            INSERT OR IGNORE INTO assignment_students (id, assignment_id, student_id, status, created_at)
            VALUES (?, ?, ?, 'assigned', ?)
        `);

        let assignedCount = 0;
        for (const studentId of student_ids) {
            const result = stmt.run(uuidv4(), req.params.id, studentId, new Date().toISOString());
            if (result.changes > 0) assignedCount++;
        }

        res.json({ message: `Assignment assigned to ${assignedCount} students` });
    } catch (error) {
        console.error('Assign students error:', error);
        res.status(500).json({ error: 'Failed to assign students' });
    }
});

// GET /api/assignments/:id/submissions - Get all submissions for assignment (Teacher/Owner or Admin)
router.get('/:id/submissions', protect, async (req, res) => {
    try {
        const assignment = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id) as any;

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        if (assignment.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to view submissions' });
        }

        const submissions = db.prepare(`
            SELECT
                assignment_students.*,
                users.username,
                users.email,
                game_results.score as latest_score,
                game_results.accuracy as latest_accuracy
            FROM assignment_students
            JOIN users ON assignment_students.student_id = users.id
            LEFT JOIN game_results ON assignment_students.best_result_id = game_results.id
            WHERE assignment_students.assignment_id = ?
            ORDER BY assignment_students.submitted_at DESC
        `).all(req.params.id);

        res.json({ submissions });
    } catch (error) {
        console.error('Fetch submissions error:', error);
        res.status(500).json({ error: 'Failed to fetch submissions' });
    }
});

// POST /api/assignments/:id/submit - Submit assignment (Student)
router.post('/:id/submit', protect, async (req, res) => {
    const { result_id } = req.body;

    if (!result_id) {
        return res.status(400).json({ error: 'result_id is required' });
    }

    try {
        const assignment = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id) as any;

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        const studentAssignment = db.prepare(`
            SELECT * FROM assignment_students
            WHERE assignment_id = ? AND student_id = ?
        `).get(req.params.id, req.user.id) as any;

        if (!studentAssignment) {
            return res.status(403).json({ error: 'This assignment is not assigned to you' });
        }

        // Check max attempts
        if (studentAssignment.attempts_count >= assignment.max_attempts) {
            return res.status(400).json({ error: 'Maximum attempts reached' });
        }

        // Get the game result
        const result = db.prepare(`
            SELECT * FROM game_results
            WHERE id = ? AND user_id = ? AND game_id = ?
        `).get(result_id, req.user.id, assignment.game_id) as any;

        if (!result) {
            return res.status(404).json({ error: 'Game result not found' });
        }

        // Update assignment_students record
        const newAttempts = studentAssignment.attempts_count + 1;
        const isBestScore = !studentAssignment.best_score || result.score > studentAssignment.best_score;

        if (isBestScore) {
            db.prepare(`
                UPDATE assignment_students
                SET attempts_count = ?,
                    best_score = ?,
                    best_result_id = ?,
                    status = 'submitted',
                    submitted_at = ?
                WHERE id = ?
            `).run(newAttempts, result.score, result_id, new Date().toISOString(), studentAssignment.id);
        } else {
            db.prepare(`
                UPDATE assignment_students
                SET attempts_count = ?,
                    status = 'submitted',
                    submitted_at = ?
                WHERE id = ?
            `).run(newAttempts, new Date().toISOString(), studentAssignment.id);
        }

        const passed = result.score >= assignment.passing_score;

        res.json({
            message: 'Assignment submitted successfully',
            score: result.score,
            passed,
            attemptsUsed: newAttempts,
            attemptsRemaining: assignment.max_attempts - newAttempts
        });
    } catch (error) {
        console.error('Submit assignment error:', error);
        res.status(500).json({ error: 'Failed to submit assignment' });
    }
});

// PATCH /api/assignments/:id/grade/:studentId - Grade assignment (Teacher/Owner or Admin)
router.patch('/:id/grade/:studentId', protect, async (req, res) => {
    const { teacher_feedback } = req.body;

    try {
        const assignment = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id) as any;

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        if (assignment.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to grade this assignment' });
        }

        const studentAssignment = db.prepare(`
            SELECT * FROM assignment_students
            WHERE assignment_id = ? AND student_id = ?
        `).get(req.params.id, req.params.studentId);

        if (!studentAssignment) {
            return res.status(404).json({ error: 'Student assignment not found' });
        }

        db.prepare(`
            UPDATE assignment_students
            SET teacher_feedback = ?,
                graded_at = ?,
                status = 'graded'
            WHERE assignment_id = ? AND student_id = ?
        `).run(teacher_feedback || null, new Date().toISOString(), req.params.id, req.params.studentId);

        res.json({ message: 'Assignment graded successfully' });
    } catch (error) {
        console.error('Grade assignment error:', error);
        res.status(500).json({ error: 'Failed to grade assignment' });
    }
});

// GET /api/students/assignments - Get all assignments for current student
router.get('/student/my-assignments', protect, async (req, res) => {
    try {
        const assignments = db.prepare(`
            SELECT
                assignments.*,
                games.title as game_title,
                games.template_id,
                assignment_students.status,
                assignment_students.attempts_count,
                assignment_students.best_score,
                assignment_students.submitted_at,
                assignment_students.teacher_feedback,
                assignment_students.graded_at
            FROM assignment_students
            JOIN assignments ON assignment_students.assignment_id = assignments.id
            JOIN games ON assignments.game_id = games.id
            WHERE assignment_students.student_id = ?
            ORDER BY assignments.due_date ASC, assignments.created_at DESC
        `).all(req.user.id);

        res.json({ assignments });
    } catch (error) {
        console.error('Fetch student assignments error:', error);
        res.status(500).json({ error: 'Failed to fetch assignments' });
    }
});

export default router;
