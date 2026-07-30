import { Router } from 'express';
import { postService } from '../services/post.service';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const posts = await postService.getAllPosts();
    res.json(posts);
  } catch (error) {
    next(error);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const post = await postService.getPostBySlug(req.params.slug);
    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }
    res.json(post);
  } catch (error) {
    next(error);
  }
});

const adminAuth = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || authHeader !== `Bearer ${process.env['ADMIN_PASSWORD']}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

router.post('/', adminAuth, async (req, res, next) => {
  try {
    const newPost = await postService.createPost(req.body);
    res.status(201).json(newPost);
  } catch (error: any) {
    if (error.message.includes('already exists')) {
      res.status(409).json({ error: error.message });
      return;
    }
    next(error);
  }
});

router.put('/:slug', adminAuth, async (req, res, next) => {
  try {
    const updatedPost = await postService.updatePost(req.params.slug, req.body);
    if (!updatedPost) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }
    res.json(updatedPost);
  } catch (error) {
    next(error);
  }
});

router.delete('/:slug', adminAuth, async (req, res, next) => {
  try {
    const deleted = await postService.deletePost(req.params.slug);
    if (!deleted) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export const postsRouter = router;
