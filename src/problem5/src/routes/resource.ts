import { Router } from 'express';
import {
  createResource,
  getResource,
  listResources,
  updateResource,
  deleteResource
} from '../controllers/resource';

const router = Router();

router.post('/', createResource);
router.get('/', listResources);
router.get('/:id', getResource);
router.put('/:id', updateResource);
router.delete('/:id', deleteResource);

export default router;
