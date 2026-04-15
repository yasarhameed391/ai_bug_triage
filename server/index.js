import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Ollama } from 'ollama';

dotenv.config();

const ollama = new Ollama({ host: 'http://localhost:11434' });

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'YasarTriageAI API',
      version: '1.0.0',
      description: 'AI-powered bug report triage API',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3002}`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./index.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'YasarTriageAI API Docs',
}));

const systemPrompt = `You are a bug triage expert. Analyze the given bug report and provide a structured analysis.

Return ONLY a JSON object with these exact fields (no markdown, no explanation):
{
  "summary": "A clean 2-3 sentence summary of the bug",
  "severity": "Low" | "Medium" | "High" | "Critical",
  "priority": "P1" | "P2" | "P3" | "P4",
  "stepsToReproduce": ["Step 1", "Step 2", "Step 3"],
  "rootCause": "Most likely root cause explanation"
}

Severity Guidelines:
- Critical: Data loss, security vulnerability, complete feature breakage
- High: Major functionality broken, workaround exists
- Medium: Feature partially broken, minor impact
- Low: Cosmetic, enhancement, trivial issue

Priority Guidelines:
- P1: Critical severity, immediate attention needed
- P2: High severity, must fix in current release
- P3: Medium severity, should fix in normal cycle
- P4: Low severity, fix when convenient`;

/**
 * @swagger
 * /api/analyze:
 *   post:
 *     summary: Analyze a bug report
 *     description: Uses AI to analyze a bug report and extract key information including summary, severity, priority, steps to reproduce, and possible root cause.
 *     tags:
 *       - Analysis
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - bugReport
 *             properties:
 *               bugReport:
 *                 type: string
 *                 description: The raw bug report text to analyze
 *                 example: "User cannot login when clicking the login button. Error shows 'Invalid credentials' even with correct password. Happens on Chrome browser."
 *     responses:
 *       200:
 *         description: Successful analysis
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 summary:
 *                   type: string
 *                 severity:
 *                   type: string
 *                   enum: [Low, Medium, High, Critical]
 *                 priority:
 *                   type: string
 *                   enum: [P1, P2, P3, P4]
 *                 stepsToReproduce:
 *                   type: array
 *                   items:
 *                     type: string
 *                 rootCause:
 *                   type: string
 *             example:
 *               summary: "Users are unable to log in when using the login button, receiving an 'Invalid credentials' error even with correct credentials. This issue only occurs in Chrome browser."
 *               severity: "High"
 *               priority: "P2"
 *               stepsToReproduce:
 *                 - "Navigate to the login page"
 *                 - "Enter valid credentials"
 *                 - "Click the login button"
 *                 - "Observe the 'Invalid credentials' error"
 *               rootCause: "Possible issue with Chrome's form submission behavior or session cookie handling in the authentication middleware."
 *       400:
 *         description: Invalid request (bug report too short or missing)
 *       500:
 *         description: Server error (API key issue or AI failure)
 */
app.post('/api/analyze', async (req, res) => {
  try {
    const { bugReport } = req.body;

    if (!bugReport || bugReport.trim().length < 10) {
      return res.status(400).json({ 
        error: 'Please provide a valid bug report (minimum 10 characters)' 
      });
    }

    const response = await ollama.chat({
      model: 'llama3.2',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: bugReport }
      ],
    });

    const content = response.message?.content?.trim();
    
    if (!content) {
      throw new Error('No response from AI');
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Invalid JSON response from AI');
      }
    }

    res.json(parsed);
  } catch (error) {
    console.error('Analysis error:', error.message, error.stack);
    
    if (error.code === 'insufficient_quota' || error.status === 401) {
      return res.status(500).json({ 
        error: 'API key configuration error. Please check your OpenAI API key.' 
      });
    }
    
    if (error.code === 'rate_limit_exceeded') {
      return res.status(429).json({ 
        error: 'Rate limit exceeded. Please try again in a moment.' 
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to analyze bug report. Please try again.' 
    });
  }
});

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check
 *     description: Check if the API is running
 *     tags:
 *       - Health
 *     responses:
 *       200:
 *         description: API is healthy
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

/**
 * @swagger
 * /api-spec:
 *   get:
 *     summary: Get OpenAPI spec
 *     description: Returns the raw OpenAPI specification in JSON format
 *     tags:
 *       - Documentation
 *     responses:
 *       200:
 *         description: OpenAPI specification
 */
app.get('/api-spec', (req, res) => {
  res.json(swaggerSpec);
});

app.listen(PORT, () => {
  console.log(`YasarTriageAI server running on port ${PORT}`);
});