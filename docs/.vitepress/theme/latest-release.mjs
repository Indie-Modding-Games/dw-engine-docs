// The newest stable release of a repository, asked to GitHub once per visit.
const organization = "Indie-Modding-Games";
const requests = new Map();

export function releasePage(repository) {
  return `https://github.com/${organization}/${repository}/releases/latest`;
}

export function latestRelease(repository) {
  if (!requests.has(repository)) {
    const request = fetch(`https://api.github.com/repos/${organization}/${repository}/releases/latest`)
      .then((answer) => (answer.ok ? answer.json() : null))
      .catch(() => null);
    requests.set(repository, request);
  }
  return requests.get(repository);
}
