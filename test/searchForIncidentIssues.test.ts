import { searchForIncidentIssues } from '../src/utils/github/searchForIncidentIssues.js';

// Mock Octokit
const mockGraphql = jest.fn();
jest.mock('octokit', () => ({
  Octokit: jest.fn().mockImplementation(() => ({
    graphql: mockGraphql,
  })),
}));

const incidentBody = (service: string) =>
  `An error occurred during the execution of a CI/CD workflow.\n\n**Service:** ${service}\n**Dedup Key:** 2b0c3f1e`;

const mockSearchResults = (
  issues: { body: null | string; number: number; title: string }[],
  // The query selects fields on Issue only, so a pull request is an empty node
  pullRequestNodes: object[] = [],
) => {
  mockGraphql.mockResolvedValue({
    search: {
      edges: [
        ...pullRequestNodes.map((node) => ({ node })),
        ...issues.map((issue) => ({ node: { ...issue, state: 'OPEN' } })),
      ],
      pageInfo: {
        endCursor: null,
        hasNextPage: false,
      },
    },
  });
};

describe('searchForIncidentIssues', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('searches the repository for the service', async () => {
    mockSearchResults([]);

    await searchForIncidentIssues(
      'token',
      'Jahia/module-manager',
      'module-manager-8.2.3',
    );

    expect(mockGraphql).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        searchQuery: 'repo:Jahia/module-manager module-manager-8.2.3',
      }),
    );
  });

  it('keeps the incident issue of the service', async () => {
    mockSearchResults([
      {
        body: incidentBody('module-manager-8.2.3'),
        number: 270,
        title: 'module-manager-8.2.3 - 1/33 FAILED test during test execution',
      },
    ]);

    const issues = await searchForIncidentIssues(
      'token',
      'Jahia/module-manager',
      'module-manager-8.2.3',
    );

    expect(issues.map((i) => i.number)).toEqual([270]);
  });

  // Jahia/module-manager#272: a comment of the 8.2.2 incident cited 8.2.3,
  // so a green 8.2.3 run closed it.
  it('drops the incident issue of another service that the search matched', async () => {
    mockSearchResults([
      {
        body: incidentBody('module-manager-8.2.2'),
        number: 272,
        title: 'module-manager-8.2.2 - 3/33 FAILED tests during test execution',
      },
    ]);

    const issues = await searchForIncidentIssues(
      'token',
      'Jahia/module-manager',
      'module-manager-8.2.3',
    );

    expect(issues).toEqual([]);
  });

  it.each([
    ['module-manager', 'module-manager-8.2.2'],
    ['module-manager-8.2', 'module-manager-8.2.2'],
  ])(
    'drops the issue of a service that %s only prefixes',
    async (service, issueService) => {
      mockSearchResults([
        {
          body: incidentBody(issueService),
          number: 272,
          title: `${issueService} - 3/33 FAILED tests during test execution`,
        },
      ]);

      const issues = await searchForIncidentIssues(
        'token',
        'Jahia/module-manager',
        service,
      );

      expect(issues).toEqual([]);
    },
  );

  it('drops a pull request that the search matched', async () => {
    mockSearchResults(
      [
        {
          body: incidentBody('module-manager-8.2.3'),
          number: 270,
          title:
            'module-manager-8.2.3 - 1/33 FAILED test during test execution',
        },
      ],
      [{}],
    );

    const issues = await searchForIncidentIssues(
      'token',
      'Jahia/module-manager',
      'module-manager-8.2.3',
    );

    expect(issues.map((i) => i.number)).toEqual([270]);
  });

  it('drops an issue that jahia-reporter did not write', async () => {
    mockSearchResults([
      {
        body: 'The module-manager-8.2.3 nightly run is slow.',
        number: 280,
        title: 'module-manager-8.2.3 - nightly run is slow',
      },
      {
        body: null,
        number: 281,
        title: 'module-manager-8.2.3 - no body',
      },
    ]);

    const issues = await searchForIncidentIssues(
      'token',
      'Jahia/module-manager',
      'module-manager-8.2.3',
    );

    expect(issues).toEqual([]);
  });
});
