import { searchForIssues } from './searchForIssues.js';

// Returns the incident issues that jahia-reporter created for the service
export const searchForIncidentIssues = async (
  githubToken: string,
  repository: string,
  service: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any[]> => {
  const issues = await searchForIssues(githubToken, repository, service);

  // The "Dedup Key" string keeps out the issues that jahia-reporter did not
  // create, and a pull request, which the query returns as an empty node.
  // The search also matches an issue whose comments cite the service, so the
  // title, which starts with the service, decides which issues belong to it.
  return issues.filter(
    (i) =>
      i.body &&
      i.body.includes('Dedup Key') &&
      i.title.startsWith(`${service} - `),
  );
};
