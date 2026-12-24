import { answerQuestion } from '../services/qaService.js';

export async function ask(req, res) {
  const { question } = req.body || {};
  const result = await answerQuestion({ question });
  res.json(result);
}
