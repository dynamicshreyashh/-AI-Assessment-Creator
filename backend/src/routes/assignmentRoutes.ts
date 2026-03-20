import { Router } from 'express';
import multer from 'multer';

import { createAssignment, getAssignmentById } from '../controllers/assignmentController';

const router = Router();

// In-memory upload storage keeps the example implementation simple while supporting optional attachments.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

router.post('/assignments', upload.single('file'), createAssignment);
router.get('/assignments/:assignmentId', getAssignmentById);

export default router;
