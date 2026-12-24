import { getGovernanceOverview } from '../services/governanceService.js';

export async function getSources(req, res) {
  const result = await getGovernanceOverview();
  res.json(result);
}
