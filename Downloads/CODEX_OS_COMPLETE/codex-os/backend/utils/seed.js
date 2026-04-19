require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { customAlphabet } = require('nanoid');
const User = require('../models/User');
const Task = require('../models/Task');
const Resource = require('../models/Resource');

const connectDB = require('../config/db');

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const nanoid = customAlphabet(alphabet, 4);
const genKey = () => `CXOS-${nanoid()}-${nanoid()}-${nanoid()}`;

const seed = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Task.deleteMany({});
  await Resource.deleteMany({});
  console.log('🗑  Cleared existing data');

  // Create users with known private keys for testing
  const usersData = [
    { name: 'Apex CEO', email: 'ceo@codexos.dev', password: 'CodeX@2024!', role: 'CEO' },
    { name: 'Arif Rahman', email: 'ai@codexos.dev', password: 'CodeX@2024!', role: 'AI_ENGINEER' },
    { name: 'Sara Islam', email: 'backend@codexos.dev', password: 'CodeX@2024!', role: 'BACKEND_ENGINEER' },
    { name: 'Tanvir Ahmed', email: 'frontend@codexos.dev', password: 'CodeX@2024!', role: 'FRONTEND_ENGINEER' },
    { name: 'Riya Chowdhury', email: 'data@codexos.dev', password: 'CodeX@2024!', role: 'DATA_ENGINEER' },
  ];

  const keys = {};
  const createdUsers = [];

  for (const u of usersData) {
    const pk = genKey();
    keys[u.role] = pk;
    const pkHash = await bcrypt.hash(pk, 12);
    const user = await User.create({
      name: u.name,
      email: u.email,
      password: u.password,
      role: u.role,
      privateKey: pk.slice(0, 5) + '***',
      privateKeyHash: pkHash,
      score: Math.floor(Math.random() * 200),
      currentStreak: Math.floor(Math.random() * 10),
      totalTasksCompleted: Math.floor(Math.random() * 8),
      totalTasksAssigned: 10
    });
    createdUsers.push(user);
    console.log(`✅ Created user: ${u.name} | Role: ${u.role} | KEY: ${pk}`);
  }

  const ceo = createdUsers.find(u => u.role === 'CEO');
  const aiEng = createdUsers.find(u => u.role === 'AI_ENGINEER');
  const beEng = createdUsers.find(u => u.role === 'BACKEND_ENGINEER');
  const feEng = createdUsers.find(u => u.role === 'FRONTEND_ENGINEER');
  const deEng = createdUsers.find(u => u.role === 'DATA_ENGINEER');

  // Create tasks
  const now = new Date();
  const d = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  const tasksData = [
    // AI Engineer tasks
    {
      title: 'Complete PyTorch 60-min Blitz',
      description: 'Work through the official PyTorch beginner tutorial. Understand tensors, autograd, and the training loop. Create a notebook showing a working training loop with decreasing loss.',
      assignedTo: aiEng._id, assignedRole: 'AI_ENGINEER', assignedBy: ceo._id,
      deadline: d(3), phase: 'WEEK_2', priority: 'HIGH', pointsValue: 15,
      resources: [
        { title: 'PyTorch 60-Minute Blitz', url: 'https://pytorch.org/tutorials/beginner/deep_learning_60min_blitz.html', type: 'DOCS' },
        { title: 'Karpathy Neural Nets Zero to Hero', url: 'https://www.youtube.com/watch?v=VMj-3S1tku0', type: 'VIDEO' }
      ]
    },
    {
      title: 'Run NanoGPT on Shakespeare',
      description: 'Clone NanoGPT, train it on the Shakespeare dataset. Target: loss below 1.5. Save the model checkpoint and generate 3 Shakespeare-style paragraphs.',
      assignedTo: aiEng._id, assignedRole: 'AI_ENGINEER', assignedBy: ceo._id,
      deadline: d(7), phase: 'WEEK_3', priority: 'CRITICAL', pointsValue: 25,
      resources: [
        { title: 'NanoGPT GitHub', url: 'https://github.com/karpathy/nanoGPT', type: 'GITHUB' },
        { title: 'Karpathy: Build GPT from Scratch', url: 'https://www.youtube.com/watch?v=kCc8FmEb1nY', type: 'VIDEO' }
      ]
    },
    {
      title: 'Fine-tune Mistral 7B with QLoRA',
      description: 'Use Unsloth to fine-tune Mistral 7B on 50 custom instruction examples on Google Colab. Document training loss curve. Submit merged model checkpoint link.',
      assignedTo: aiEng._id, assignedRole: 'AI_ENGINEER', assignedBy: ceo._id,
      deadline: d(14), phase: 'WEEK_4', priority: 'CRITICAL', pointsValue: 30,
      resources: [
        { title: 'Unsloth Fine-tuning', url: 'https://github.com/unslothai/unsloth', type: 'GITHUB' },
        { title: 'QLoRA Paper', url: 'https://github.com/artidoro/qlora', type: 'GITHUB' }
      ]
    },
    // Data Engineer tasks
    {
      title: 'Curate 50K Instruction Pairs',
      description: 'Build a pipeline to collect, clean, and format 50,000 instruction pairs in Alpaca format. Store on HuggingFace Hub. Include deduplication step.',
      assignedTo: deEng._id, assignedRole: 'DATA_ENGINEER', assignedBy: ceo._id,
      deadline: d(21), phase: 'PHASE_1', priority: 'CRITICAL', pointsValue: 30,
      resources: [
        { title: 'Stanford Alpaca Dataset', url: 'https://huggingface.co/datasets/tatsu-lab/alpaca', type: 'DOCS' },
        { title: 'HuggingFace Datasets', url: 'https://huggingface.co/docs/datasets/', type: 'DOCS' }
      ]
    },
    {
      title: 'Build Data Cleaning Pipeline',
      description: 'Write Python script to: remove HTML, fix encoding, normalize whitespace, run perplexity filter. Target: reduce noise by 30%.',
      assignedTo: deEng._id, assignedRole: 'DATA_ENGINEER', assignedBy: ceo._id,
      deadline: d(10), phase: 'PHASE_1', priority: 'HIGH', pointsValue: 20,
      resources: [
        { title: 'BigScience Data Tooling', url: 'https://github.com/bigscience-workshop/data-tooling', type: 'GITHUB' }
      ]
    },
    // Backend Engineer tasks
    {
      title: 'Set up CODE X OS API',
      description: 'Deploy the backend API to Render. Configure MongoDB Atlas. Verify all endpoints respond correctly. Test auth flow end-to-end.',
      assignedTo: beEng._id, assignedRole: 'BACKEND_ENGINEER', assignedBy: ceo._id,
      deadline: d(5), phase: 'WEEK_1', priority: 'HIGH', pointsValue: 20,
      resources: [
        { title: 'Render Deployment Guide', url: 'https://render.com/docs', type: 'DOCS' },
        { title: 'MongoDB Atlas Setup', url: 'https://www.mongodb.com/docs/atlas/', type: 'DOCS' }
      ]
    },
    {
      title: 'Implement RunPod Training Automation',
      description: 'Write a script that auto-provisions a RunPod A100 instance, starts the training job, monitors loss via W&B, and auto-terminates on completion.',
      assignedTo: beEng._id, assignedRole: 'BACKEND_ENGINEER', assignedBy: ceo._id,
      deadline: d(18), phase: 'PHASE_2', priority: 'MEDIUM', pointsValue: 25,
      resources: [
        { title: 'RunPod API Docs', url: 'https://docs.runpod.io/', type: 'DOCS' },
        { title: 'Weights & Biases API', url: 'https://docs.wandb.ai/', type: 'DOCS' }
      ]
    },
    // Frontend Engineer tasks
    {
      title: 'Deploy CODE X OS Frontend',
      description: 'Deploy the React PWA to Vercel. Configure environment variables. Test PWA installation on mobile. Verify all dashboards load correctly.',
      assignedTo: feEng._id, assignedRole: 'FRONTEND_ENGINEER', assignedBy: ceo._id,
      deadline: d(5), phase: 'WEEK_1', priority: 'HIGH', pointsValue: 20,
      resources: [
        { title: 'Vercel Deployment', url: 'https://vercel.com/docs', type: 'DOCS' },
        { title: 'Vite PWA Plugin', url: 'https://vite-pwa-org.netlify.app/', type: 'DOCS' }
      ]
    },
    {
      title: 'Build Model Demo Chat UI',
      description: 'Create a Gradio-inspired chat interface that connects to Ollama local endpoint. Stream responses. Support markdown rendering.',
      assignedTo: feEng._id, assignedRole: 'FRONTEND_ENGINEER', assignedBy: ceo._id,
      deadline: d(28), phase: 'PHASE_4', priority: 'MEDIUM', pointsValue: 25,
      resources: [
        { title: 'Ollama REST API', url: 'https://github.com/ollama/ollama/blob/main/docs/api.md', type: 'DOCS' },
        { title: 'Gradio Examples', url: 'https://gradio.app/', type: 'DOCS' }
      ]
    },
  ];

  for (const taskData of tasksData) {
    await Task.create(taskData);
  }
  console.log(`✅ Created ${tasksData.length} tasks`);

  // Create resources
  const resourcesData = [
    // Foundation - All roles
    { title: 'Kaggle Python Course', url: 'https://www.kaggle.com/learn/python', type: 'DOCS', targetRoles: ['ALL'], stage: 'FOUNDATION', category: 'PYTHON', difficulty: 'BEGINNER', estimatedTime: '3 days', addedBy: ceo._id, description: 'Free interactive Python course, AI-focused path' },
    { title: 'The Illustrated Transformer', url: 'https://jalammar.github.io/illustrated-transformer/', type: 'ARTICLE', targetRoles: ['ALL'], stage: 'WEEK_3', category: 'TRANSFORMERS', difficulty: 'BEGINNER', estimatedTime: '3 hours', addedBy: ceo._id, description: 'Best visual explanation of how transformers work' },
    // AI Engineer
    { title: 'PyTorch 60-Minute Blitz', url: 'https://pytorch.org/tutorials/beginner/deep_learning_60min_blitz.html', type: 'DOCS', targetRoles: ['AI_ENGINEER', 'CEO'], stage: 'WEEK_2', category: 'PYTORCH', difficulty: 'BEGINNER', estimatedTime: '1 day', addedBy: ceo._id, description: 'Official PyTorch beginner guide' },
    { title: 'Karpathy: Neural Nets Zero to Hero', url: 'https://www.youtube.com/watch?v=VMj-3S1tku0', type: 'VIDEO', targetRoles: ['AI_ENGINEER', 'CEO'], stage: 'WEEK_2', category: 'PYTORCH', difficulty: 'BEGINNER', estimatedTime: '3 days', addedBy: ceo._id, description: 'Best free deep learning course by ex-Tesla AI director' },
    { title: 'NanoGPT Repository', url: 'https://github.com/karpathy/nanoGPT', type: 'GITHUB', targetRoles: ['AI_ENGINEER'], stage: 'WEEK_3', category: 'TRANSFORMERS', difficulty: 'INTERMEDIATE', estimatedTime: '2 days', addedBy: ceo._id, description: '300-line GPT implementation — your training blueprint' },
    { title: 'Unsloth Fine-Tuning', url: 'https://github.com/unslothai/unsloth', type: 'GITHUB', targetRoles: ['AI_ENGINEER'], stage: 'WEEK_4', category: 'FINE_TUNING', difficulty: 'INTERMEDIATE', estimatedTime: '2 days', addedBy: ceo._id, description: '2x faster fine-tuning with free Colab notebooks' },
    { title: 'QLoRA Paper + Code', url: 'https://github.com/artidoro/qlora', type: 'GITHUB', targetRoles: ['AI_ENGINEER'], stage: 'WEEK_4', category: 'FINE_TUNING', difficulty: 'INTERMEDIATE', estimatedTime: '1 day', addedBy: ceo._id, description: 'The QLoRA method that enables fine-tuning on 1 GPU' },
    // Data Engineer
    { title: 'HuggingFace Datasets Docs', url: 'https://huggingface.co/docs/datasets/', type: 'DOCS', targetRoles: ['DATA_ENGINEER', 'CEO'], stage: 'PHASE_1', category: 'DATA', difficulty: 'BEGINNER', estimatedTime: '2 days', addedBy: ceo._id, description: 'Official guide for loading and processing ML datasets' },
    { title: 'Stanford Alpaca Dataset', url: 'https://huggingface.co/datasets/tatsu-lab/alpaca', type: 'DOCS', targetRoles: ['DATA_ENGINEER', 'AI_ENGINEER'], stage: 'PHASE_1', category: 'DATA', difficulty: 'BEGINNER', estimatedTime: '2 hours', addedBy: ceo._id, description: '52K instruction pairs — the gold standard format' },
    { title: 'OpenOrca Dataset', url: 'https://huggingface.co/datasets/Open-Orca/OpenOrca', type: 'DOCS', targetRoles: ['DATA_ENGINEER'], stage: 'PHASE_1', category: 'DATA', difficulty: 'BEGINNER', estimatedTime: '1 hour', addedBy: ceo._id, description: 'High-quality instruction data for fine-tuning' },
    // Backend
    { title: 'RunPod Docs', url: 'https://docs.runpod.io/', type: 'DOCS', targetRoles: ['BACKEND_ENGINEER', 'CEO'], stage: 'PHASE_2', category: 'INFRASTRUCTURE', difficulty: 'INTERMEDIATE', estimatedTime: '1 day', addedBy: ceo._id, description: 'GPU cloud rental — cheapest A100 access' },
    { title: 'MongoDB Atlas Setup', url: 'https://www.mongodb.com/docs/atlas/', type: 'DOCS', targetRoles: ['BACKEND_ENGINEER'], stage: 'FOUNDATION', category: 'INFRASTRUCTURE', difficulty: 'BEGINNER', estimatedTime: '2 hours', addedBy: ceo._id, description: 'Free MongoDB cloud database setup' },
    // Frontend
    { title: 'Vite PWA Plugin', url: 'https://vite-pwa-org.netlify.app/', type: 'DOCS', targetRoles: ['FRONTEND_ENGINEER'], stage: 'FOUNDATION', category: 'INFRASTRUCTURE', difficulty: 'BEGINNER', estimatedTime: '1 day', addedBy: ceo._id, description: 'Make your React app installable as a PWA' },
    { title: 'Ollama API Docs', url: 'https://github.com/ollama/ollama/blob/main/docs/api.md', type: 'DOCS', targetRoles: ['FRONTEND_ENGINEER', 'BACKEND_ENGINEER'], stage: 'PHASE_4', category: 'DEPLOYMENT', difficulty: 'BEGINNER', estimatedTime: '3 hours', addedBy: ceo._id, description: 'Local model inference REST API' },
    // Evaluation
    { title: 'lm-evaluation-harness', url: 'https://github.com/EleutherAI/lm-evaluation-harness', type: 'GITHUB', targetRoles: ['AI_ENGINEER', 'DATA_ENGINEER'], stage: 'PHASE_4', category: 'EVALUATION', difficulty: 'INTERMEDIATE', estimatedTime: '1 day', addedBy: ceo._id, description: 'Industry-standard LLM benchmark suite' },
  ];

  for (const r of resourcesData) {
    await Resource.create(r);
  }
  console.log(`✅ Created ${resourcesData.length} resources`);

  console.log('\n═══════════════════════════════════════════════');
  console.log('  CODE X OS — SEED COMPLETE');
  console.log('═══════════════════════════════════════════════');
  console.log('\n  LOGIN CREDENTIALS:\n');
  for (const [role, key] of Object.entries(keys)) {
    const user = usersData.find(u => u.role === role);
    console.log(`  ${role}`);
    console.log(`  Email:    ${user.email}`);
    console.log(`  Password: ${user.password}`);
    console.log(`  Key:      ${key}`);
    console.log('');
  }
  console.log('═══════════════════════════════════════════════\n');

  process.exit(0);
};

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
