/** GitHub calls for publishing. Env: GITHUB_TOKEN (fine-grained, this repo only, Contents: read and write), GITHUB_REPO. */
export async function github(path: string, init: { method: string; body: unknown }) {
  const res = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPO || "Ghost-ops721/ramiya-karanjias"}${path}`, {
    method: init.method,
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN ?? ""}`,
      accept: "application/vnd.github+json",
      "user-agent": "ramiyarkaranjia-admin",
      "content-type": "application/json",
    },
    body: JSON.stringify(init.body),
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.status === 204 ? null : res.json();
}
