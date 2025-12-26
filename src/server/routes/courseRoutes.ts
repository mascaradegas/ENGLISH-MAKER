import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/connection.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Helper to check if user is teacher or admin
const isTeacherOrAdmin = (user: any) => {
    return user.role === 'teacher' || user.role === 'admin' || user.isAdmin;
};

// ============== COURSES ==============

// POST /api/courses - Create a new course (Teacher/Admin only)
router.post('/', protect, async (req, res) => {
    if (!isTeacherOrAdmin(req.user)) {
        return res.status(403).json({ error: 'Only teachers and admins can create courses' });
    }

    const { title, description, level, thumbnail_url } = req.body;

    if (!title) {
        return res.status(400).json({ error: 'Course title is required' });
    }

    try {
        const courseId = uuidv4();
        const now = new Date().toISOString();

        db.prepare(`
            INSERT INTO courses (id, title, description, level, thumbnail_url, teacher_id, is_published, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)
        `).run(courseId, title, description || null, level || null, thumbnail_url || null, req.user.id, now, now);

        const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId);

        res.status(201).json({ course });
    } catch (error) {
        console.error('Create course error:', error);
        res.status(500).json({ error: 'Failed to create course' });
    }
});

// GET /api/courses - Get all published courses (or all for teachers/admins)
router.get('/', protect, async (req, res) => {
    try {
        let query = 'SELECT courses.*, users.username as teacher_name FROM courses LEFT JOIN users ON courses.teacher_id = users.id';
        const params: any[] = [];

        if (!isTeacherOrAdmin(req.user)) {
            query += ' WHERE courses.is_published = 1';
        }

        query += ' ORDER BY courses.created_at DESC';

        const courses = db.prepare(query).all(...params);

        res.json({ courses });
    } catch (error) {
        console.error('Fetch courses error:', error);
        res.status(500).json({ error: 'Failed to fetch courses' });
    }
});

// GET /api/courses/:id - Get single course with lessons
router.get('/:id', protect, async (req, res) => {
    try {
        const course = db.prepare(`
            SELECT courses.*, users.username as teacher_name
            FROM courses
            LEFT JOIN users ON courses.teacher_id = users.id
            WHERE courses.id = ?
        `).get(req.params.id) as any;

        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }

        // Check if user can view unpublished courses
        if (!course.is_published && !isTeacherOrAdmin(req.user) && course.teacher_id !== req.user.id) {
            return res.status(403).json({ error: 'This course is not published' });
        }

        // Get lessons for this course
        const lessons = db.prepare('SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index ASC').all(req.params.id);

        // Check if user is enrolled
        const enrollment = db.prepare('SELECT * FROM enrollments WHERE course_id = ? AND student_id = ?')
            .get(req.params.id, req.user.id);

        res.json({
            course,
            lessons,
            isEnrolled: !!enrollment,
            enrollment
        });
    } catch (error) {
        console.error('Fetch course error:', error);
        res.status(500).json({ error: 'Failed to fetch course' });
    }
});

// PATCH /api/courses/:id - Update course (Teacher/Owner or Admin only)
router.patch('/:id', protect, async (req, res) => {
    const { title, description, level, thumbnail_url, is_published } = req.body;

    try {
        const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id) as any;

        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }

        // Only owner or admin can update
        if (course.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to update this course' });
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

        if (level !== undefined) {
            updates.push('level = ?');
            params.push(level);
        }

        if (thumbnail_url !== undefined) {
            updates.push('thumbnail_url = ?');
            params.push(thumbnail_url);
        }

        if (is_published !== undefined) {
            updates.push('is_published = ?');
            params.push(is_published ? 1 : 0);
        }

        updates.push('updated_at = ?');
        params.push(new Date().toISOString());

        params.push(req.params.id);

        db.prepare(`UPDATE courses SET ${updates.join(', ')} WHERE id = ?`).run(...params);

        const updatedCourse = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
        res.json({ course: updatedCourse });
    } catch (error) {
        console.error('Update course error:', error);
        res.status(500).json({ error: 'Failed to update course' });
    }
});

// DELETE /api/courses/:id - Delete course (Owner or Admin only)
router.delete('/:id', protect, async (req, res) => {
    try {
        const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id) as any;

        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }

        if (course.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to delete this course' });
        }

        db.prepare('DELETE FROM courses WHERE id = ?').run(req.params.id);
        res.json({ message: 'Course deleted successfully' });
    } catch (error) {
        console.error('Delete course error:', error);
        res.status(500).json({ error: 'Failed to delete course' });
    }
});

// POST /api/courses/:id/enroll - Enroll in a course (Student)
router.post('/:id/enroll', protect, async (req, res) => {
    try {
        const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id) as any;

        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }

        if (!course.is_published) {
            return res.status(400).json({ error: 'This course is not yet published' });
        }

        // Check if already enrolled
        const existing = db.prepare('SELECT id FROM enrollments WHERE course_id = ? AND student_id = ?')
            .get(req.params.id, req.user.id);

        if (existing) {
            return res.status(400).json({ error: 'Already enrolled in this course' });
        }

        const enrollmentId = uuidv4();
        db.prepare(`
            INSERT INTO enrollments (id, course_id, student_id, enrolled_at, progress_percentage)
            VALUES (?, ?, ?, ?, 0)
        `).run(enrollmentId, req.params.id, req.user.id, new Date().toISOString());

        res.status(201).json({ message: 'Enrolled successfully', enrollmentId });
    } catch (error) {
        console.error('Enroll error:', error);
        res.status(500).json({ error: 'Failed to enroll in course' });
    }
});

// GET /api/courses/:id/students - Get enrolled students (Teacher/Owner or Admin)
router.get('/:id/students', protect, async (req, res) => {
    try {
        const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id) as any;

        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }

        if (course.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to view students' });
        }

        const students = db.prepare(`
            SELECT enrollments.*, users.username, users.email, users.level, users.xp
            FROM enrollments
            JOIN users ON enrollments.student_id = users.id
            WHERE enrollments.course_id = ?
            ORDER BY enrollments.enrolled_at DESC
        `).all(req.params.id);

        res.json({ students });
    } catch (error) {
        console.error('Fetch students error:', error);
        res.status(500).json({ error: 'Failed to fetch students' });
    }
});

// ============== LESSONS ==============

// POST /api/courses/:courseId/lessons - Create a lesson (Teacher/Owner or Admin)
router.post('/:courseId/lessons', protect, async (req, res) => {
    const { title, description, lesson_type } = req.body;

    if (!title) {
        return res.status(400).json({ error: 'Lesson title is required' });
    }

    try {
        const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.courseId) as any;

        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }

        if (course.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to add lessons to this course' });
        }

        const lessonId = uuidv4();
        const now = new Date().toISOString();

        // Get max order_index
        const maxOrder = db.prepare('SELECT MAX(order_index) as max FROM lessons WHERE course_id = ?').get(req.params.courseId) as any;
        const orderIndex = (maxOrder?.max || 0) + 1;

        db.prepare(`
            INSERT INTO lessons (id, course_id, title, description, lesson_type, order_index, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(lessonId, req.params.courseId, title, description || null, lesson_type || 'mixed', orderIndex, now, now);

        const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(lessonId);

        res.status(201).json({ lesson });
    } catch (error) {
        console.error('Create lesson error:', error);
        res.status(500).json({ error: 'Failed to create lesson' });
    }
});

// GET /api/lessons/:id - Get lesson with materials
router.get('/lessons/:id', protect, async (req, res) => {
    try {
        const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id) as any;

        if (!lesson) {
            return res.status(404).json({ error: 'Lesson not found' });
        }

        // Check if user can access this lesson
        const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(lesson.course_id) as any;

        if (!course.is_published && !isTeacherOrAdmin(req.user) && course.teacher_id !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized to view this lesson' });
        }

        // Get materials
        const materials = db.prepare('SELECT * FROM content_materials WHERE lesson_id = ? ORDER BY order_index ASC').all(req.params.id);

        // Get progress for this student
        const progress = db.prepare('SELECT * FROM lesson_progress WHERE lesson_id = ? AND student_id = ?')
            .get(req.params.id, req.user.id);

        res.json({ lesson, materials, progress });
    } catch (error) {
        console.error('Fetch lesson error:', error);
        res.status(500).json({ error: 'Failed to fetch lesson' });
    }
});

// PATCH /api/lessons/:id - Update lesson (Teacher/Owner or Admin)
router.patch('/lessons/:id', protect, async (req, res) => {
    const { title, description, lesson_type } = req.body;

    try {
        const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id) as any;

        if (!lesson) {
            return res.status(404).json({ error: 'Lesson not found' });
        }

        const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(lesson.course_id) as any;

        if (course.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to update this lesson' });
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

        if (lesson_type !== undefined) {
            updates.push('lesson_type = ?');
            params.push(lesson_type);
        }

        updates.push('updated_at = ?');
        params.push(new Date().toISOString());

        params.push(req.params.id);

        db.prepare(`UPDATE lessons SET ${updates.join(', ')} WHERE id = ?`).run(...params);

        const updatedLesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
        res.json({ lesson: updatedLesson });
    } catch (error) {
        console.error('Update lesson error:', error);
        res.status(500).json({ error: 'Failed to update lesson' });
    }
});

// DELETE /api/lessons/:id - Delete lesson (Teacher/Owner or Admin)
router.delete('/lessons/:id', protect, async (req, res) => {
    try {
        const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id) as any;

        if (!lesson) {
            return res.status(404).json({ error: 'Lesson not found' });
        }

        const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(lesson.course_id) as any;

        if (course.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to delete this lesson' });
        }

        db.prepare('DELETE FROM lessons WHERE id = ?').run(req.params.id);
        res.json({ message: 'Lesson deleted successfully' });
    } catch (error) {
        console.error('Delete lesson error:', error);
        res.status(500).json({ error: 'Failed to delete lesson' });
    }
});

// POST /api/lessons/:id/complete - Mark lesson as complete (Student)
router.post('/lessons/:id/complete', protect, async (req, res) => {
    try {
        const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);

        if (!lesson) {
            return res.status(404).json({ error: 'Lesson not found' });
        }

        // Check if progress record exists
        const existing = db.prepare('SELECT * FROM lesson_progress WHERE lesson_id = ? AND student_id = ?')
            .get(req.params.id, req.user.id);

        if (existing) {
            // Update to complete
            db.prepare('UPDATE lesson_progress SET completed = 1, completed_at = ? WHERE lesson_id = ? AND student_id = ?')
                .run(new Date().toISOString(), req.params.id, req.user.id);
        } else {
            // Create new progress record
            db.prepare(`
                INSERT INTO lesson_progress (id, lesson_id, student_id, completed, completed_at)
                VALUES (?, ?, ?, 1, ?)
            `).run(uuidv4(), req.params.id, req.user.id, new Date().toISOString());
        }

        res.json({ message: 'Lesson marked as complete' });
    } catch (error) {
        console.error('Complete lesson error:', error);
        res.status(500).json({ error: 'Failed to mark lesson as complete' });
    }
});

// ============== CONTENT MATERIALS ==============

// POST /api/lessons/:lessonId/materials - Add material to lesson (Teacher/Owner or Admin)
router.post('/lessons/:lessonId/materials', protect, async (req, res) => {
    const { material_type, title, file_url, file_size, duration, thumbnail_url } = req.body;

    if (!material_type || !title || !file_url) {
        return res.status(400).json({ error: 'Material type, title, and file URL are required' });
    }

    try {
        const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.lessonId) as any;

        if (!lesson) {
            return res.status(404).json({ error: 'Lesson not found' });
        }

        const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(lesson.course_id) as any;

        if (course.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to add materials to this lesson' });
        }

        const materialId = uuidv4();

        // Get max order_index
        const maxOrder = db.prepare('SELECT MAX(order_index) as max FROM content_materials WHERE lesson_id = ?').get(req.params.lessonId) as any;
        const orderIndex = (maxOrder?.max || 0) + 1;

        db.prepare(`
            INSERT INTO content_materials (id, lesson_id, material_type, title, file_url, file_size, duration, thumbnail_url, order_index)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(materialId, req.params.lessonId, material_type, title, file_url, file_size || null, duration || null, thumbnail_url || null, orderIndex);

        const material = db.prepare('SELECT * FROM content_materials WHERE id = ?').get(materialId);

        res.status(201).json({ material });
    } catch (error) {
        console.error('Create material error:', error);
        res.status(500).json({ error: 'Failed to create material' });
    }
});

// DELETE /api/materials/:id - Delete material (Teacher/Owner or Admin)
router.delete('/materials/:id', protect, async (req, res) => {
    try {
        const material = db.prepare('SELECT * FROM content_materials WHERE id = ?').get(req.params.id) as any;

        if (!material) {
            return res.status(404).json({ error: 'Material not found' });
        }

        const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(material.lesson_id) as any;
        const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(lesson.course_id) as any;

        if (course.teacher_id !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Not authorized to delete this material' });
        }

        db.prepare('DELETE FROM content_materials WHERE id = ?').run(req.params.id);
        res.json({ message: 'Material deleted successfully' });
    } catch (error) {
        console.error('Delete material error:', error);
        res.status(500).json({ error: 'Failed to delete material' });
    }
});

export default router;
