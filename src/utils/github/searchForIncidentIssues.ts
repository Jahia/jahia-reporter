import { searchForIssues } from './searchForIssues.js';

// Returns the incident issues that jahia-reporter created for the service
export const searchForIncidentIssues = async (
  githubToken: string,
  repository: string,
  service: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any[]> => {
  if (service.trim() === '') {
    throw new Error(
      'An empty --incidentService names no incident issue: set the flag.',
    );
  }

  const issues = await searchForIssues(githubToken, repository, service);

  // The search returns a pull request as an empty node, with no body.
  // The search also matches an issue whose comments cite the service.
  const serviceLine = `**Service:** ${service}`;
  return issues.filter(
    (i) =>
      i.body?.includes('Dedup Key') &&
      (i.title.startsWith(`${service} - `) ||
        i.body.split('\n').some((line: string) => line.trim() === serviceLine)),
  );
};
