import express from 'express';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ==================== BUG ROUTES ====================

app.get('/api/bugs', async (req, res) => {
  try {
    const bugs = await prisma.bug.findMany({ include: { snippet: true } });
    res.json(bugs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/bugs/:id', async (req, res) => {
  try {
    const bug = await prisma.bug.findUnique({
      where: { id: req.params.id },
      include: { snippet: true }
    });
    if (!bug) return res.status(404).json({ error: 'Bug not found' });
    res.json(bug);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/bugs', async (req, res) => {
  try {
    const { title, description, severity, status, tags, snippetId } = req.body;
    const bug = await prisma.bug.create({
      data: {
        title,
        description,
        severity: severity || 'medium',
        status: status || 'open',
        tags: JSON.stringify(tags || []),
        snippetId
      },
      include: { snippet: true }
    });
    res.status(201).json(bug);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.patch('/api/bugs/:id', async (req, res) => {
  try {
    const { title, description, severity, status, tags, snippetId } = req.body;
    const bug = await prisma.bug.update({
      where: { id: req.params.id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(severity && { severity }),
        ...(status && { status }),
        ...(tags && { tags: JSON.stringify(tags) }),
        ...(snippetId !== undefined && { snippetId })
      },
      include: { snippet: true }
    });
    res.json(bug);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/bugs/:id', async (req, res) => {
  try {
    await prisma.bug.delete({ where: { id: req.params.id } });
    res.json({ message: 'Bug deleted' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== SNIPPET ROUTES ====================

app.get('/api/snippets', async (req, res) => {
  try {
    const snippets = await prisma.snippet.findMany({ include: { bugs: true } });
    res.json(snippets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/snippets/:id', async (req, res) => {
  try {
    const snippet = await prisma.snippet.findUnique({
      where: { id: req.params.id },
      include: { bugs: true }
    });
    if (!snippet) return res.status(404).json({ error: 'Snippet not found' });
    res.json(snippet);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/snippets', async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    const snippet = await prisma.snippet.create({
      data: {
        title,
        content,
        tags: JSON.stringify(tags || [])
      },
      include: { bugs: true }
    });
    res.status(201).json(snippet);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.patch('/api/snippets/:id', async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    const snippet = await prisma.snippet.update({
      where: { id: req.params.id },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(tags && { tags: JSON.stringify(tags) })
      },
      include: { bugs: true }
    });
    res.json(snippet);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/snippets/:id', async (req, res) => {
  try {
    await prisma.snippet.delete({ where: { id: req.params.id } });
    res.json({ message: 'Snippet deleted' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== HEALTH CHECK ====================

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
