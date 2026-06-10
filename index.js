const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();
app.use(express.json());

const options = {
  definition: {
    openapi: '3.0.0',
    info: { 
        title: 'API de Tarefas', 
        version: '1.0.0',
        description: 'Gerencia tarefas do usuário'
    }, 
  },
  apis: ['./index.js'], 
};

const spec = swaggerJsdoc(options);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec));

let tarefas = [];
let proximoId = 1;

/**
 * @swagger
 * components:
 *   schemas:
 *     Tarefa:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         titulo:
 *           type: string
 *         feita:
 *           type: boolean
 */

/**
 * @swagger
 * /tarefas:
 *   get:
 *     summary: Lista todas as tarefas
 *     tags: [Tarefas]
 *     responses:
 *       200:
 *         description: Lista retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Tarefa'
 */
app.get('/tarefas', (req, res) => {
  res.status(200).json(tarefas); 
});

/**
 * @swagger
 * /tarefas:
 *   post:
 *     summary: Cria uma nova tarefa
 *     tags: [Tarefas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titulo:
 *                 type: string
 *     responses:
 *       201:
 *         description: Tarefa criada com sucesso
 */
app.post('/tarefas', (req, res) => {
  const novaTarefa = {
    id: proximoId++,
    titulo: req.body.titulo,
    feita: false
  };
  tarefas.push(novaTarefa);
  res.status(201).json(novaTarefa);
});

/**
 * @swagger
 * /tarefas/{id}:
 *   patch:
 *     summary: Atualiza o status da tarefa
 *     tags: [Tarefas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               feita:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Tarefa atualizada
 *       404:
 *         description: Tarefa não encontrada
 */
app.patch('/tarefas/:id', (req, res) => {
  const tarefa = tarefas.find(t => t.id === parseInt(req.params.id));
  if (!tarefa) return res.status(404).json({ erro: "Tarefa não encontrada" });
  
  if (req.body.feita !== undefined) {
    tarefa.feita = req.body.feita;
  }
  res.status(200).json(tarefa);
});

/**
 * @swagger
 * /tarefas/{id}:
 *   delete:
 *     summary: Remove uma tarefa
 *     tags: [Tarefas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Tarefa removida com sucesso
 *       404:
 *         description: Tarefa não encontrada
 */
app.delete('/tarefas/:id', (req, res) => {
  const index = tarefas.findIndex(t => t.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ erro: "Tarefa não encontrada" });

  tarefas.splice(index, 1);
  res.status(204).send(); 
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log(`Documentação Swagger em http://localhost:${PORT}/api-docs`);
});