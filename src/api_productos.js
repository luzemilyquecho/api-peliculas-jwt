const express = require("express");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");
const swaggerJsDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const cors = require('cors');

const app = express();

app.use(cors({
  origin: 'http://localhost:4200', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true 
}));

app.use(bodyParser.json());

const SECRET_KEY = "miclaveultrasecreta";
let peliculas = [
  { id: 1, title: "Inception", director: "Christopher Nolan", year: 2010, genre: "Sci-Fi", duration: 148, rating: 8.8 },
  { id: 2, title: "The Shawshank Redemption", director: "Frank Darabont", year: 1994, genre: "Drama", duration: 142, rating: 9.3 }
];

// ================== AUTENTICACIÓN ==================
/**
 * @swagger
 * /auth:
 *   post:
 *     summary: Crear token de autenticación
 *     description: Retorna un token JWT si el usuario y contraseña son correctos.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 example: emilys
 *               password:
 *                 type: string
 *                 example: emilyspass
 *     responses:
 *       200:
 *         description: Token generado
 */
app.post("/auth", (req, res) => {
  const { username, password } = req.body;
  if (username === "emilys" && password === "emilyspass") {
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "10m" });
    return res.json({ token });
  }
  res.status(401).json({ message: "Credenciales inválidas" });
});

// Middleware para verificar token
function verificarToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.sendStatus(403);
  const token = authHeader.split(" ")[1];
  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

// ================== CRUD PELÍCULAS ==================
/**
 * @swagger
 * /peliculas:
 *   get:
 *     summary: Listar todas las películas
 *     responses:
 *       200:
 *         description: Lista de películas
 *
 *   post:
 *     summary: Crear una nueva película
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: The Matrix
 *               director:
 *                 type: string
 *                 example: Wachowski Sisters
 *               year:
 *                 type: number
 *                 example: 1999
 *               genre:
 *                 type: string
 *                 example: Sci-Fi
 *               duration:
 *                 type: number
 *                 example: 136
 *               rating:
 *                 type: number
 *                 example: 8.7
 *     responses:
 *       201:
 *         description: Película creada
 */
app.get("/peliculas", (req, res) => {
  res.json(peliculas);
});

app.post("/peliculas", verificarToken, (req, res) => {
  const { title, director, year, genre, duration, rating } = req.body;
  const nuevaPelicula = { id: peliculas.length + 1, title, director, year, genre, duration, rating };
  peliculas.push(nuevaPelicula);
  res.status(201).json(nuevaPelicula);
});

/**
 * @swagger
 * /peliculas/{id}:
 *   get:
 *     summary: Obtener una película por ID
 *     tags: 
 *       - Películas
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la película a consultar
 *     responses:
 *       200:
 *         description: Película encontrada
 *         content:
 *           application/json:
 *             example:
 *               id: 1
 *               title: "Inception"
 *               director: "Christopher Nolan"
 *               year: 2010
 *               genre: "Sci-Fi"
 *               duration: 148
 *               rating: 8.8
 *       404:
 *         description: Película no encontrada
 */
app.get('/peliculas/:id', verificarToken, (req, res) => {
  const { id } = req.params;
  const pelicula = peliculas.find(p => p.id === parseInt(id));
  
  if (!pelicula) {
    return res.status(404).json({ message: "Película no encontrada" });
  }

  res.json(pelicula);
});

/**
 * @swagger
 * /peliculas/{id}:
 *   put:
 *     summary: Actualizar una película por ID
 *     security:
 *       - bearerAuth: []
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
 *               title:
 *                 type: string
 *                 example: Interstellar
 *               director:
 *                 type: string
 *                 example: Christopher Nolan
 *               year:
 *                 type: number
 *                 example: 2014
 *               genre:
 *                 type: string
 *                 example: Sci-Fi
 *               duration:
 *                 type: number
 *                 example: 169
 *               rating:
 *                 type: number
 *                 example: 8.6
 *     responses:
 *       200:
 *         description: Película actualizada
 *
 *   delete:
 *     summary: Eliminar una película por ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Película eliminada
 */
app.put("/peliculas/:id", verificarToken, (req, res) => {
  const { id } = req.params;
  const { title, director, year, genre, duration, rating } = req.body;
  const pelicula = peliculas.find((p) => p.id == id);
  if (!pelicula) return res.status(404).json({ message: "Película no encontrada" });
  pelicula.title = title;
  pelicula.director = director;
  pelicula.year = year;
  pelicula.genre = genre;
  pelicula.duration = duration;
  pelicula.rating = rating;
  res.json(pelicula);
});

app.delete("/peliculas/:id", verificarToken, (req, res) => {
  const { id } = req.params;
  peliculas = peliculas.filter((p) => p.id != id);
  res.json({ message: "Película eliminada" });
});

// ================== SWAGGER CONFIG ==================
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API de Películas con JWT",
      version: "1.0.0",
      description: "API de ejemplo con autenticación JWT para prácticas",
    },
    servers: [
      {
        url: "https://api-peliculas-jwt.onrender.com",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./api_peliculas.js"],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// ================== INICIO SERVIDOR ==================
const PORT = process.env.PORT || 3000;
app.get("/", (req, res) => {
  res.send(`
    <h1>API de Películas con Auth (JWT)</h1>
    <p>Documentación interactiva (Swagger UI): <a href="https://api-peliculas-jwt.onrender.com/api-docs">https://api-peliculas-jwt.onrender.com/api-docs</a></p>
    <hr>
    <p>👉 Endpoints disponibles:</p>
    <ul>
      <li><code>POST /auth</code> → obtener token</li>
      <li><code>GET /peliculas</code> → listar películas</li>
      <li><code>GET /peliculas/:id</code> → detalle película</li>
      <li><code>POST /peliculas</code> → crear película (requiere token)</li>
      <li><code>PUT /peliculas/:id</code> → actualizar película (requiere token)</li>
      <li><code>DELETE /peliculas/:id</code> → eliminar película (requiere token)</li>
    </ul>
    <hr>
    <p>ℹ️ Usa Postman para interactuar con la API.</p>
  `);
});

app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));