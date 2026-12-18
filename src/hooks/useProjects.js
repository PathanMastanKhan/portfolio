import { useEffect, useState } from "react";
import { loadKey, saveKey } from "../utils/store";

const byYearDesc = (a, b) => Number(b.year || 0) - Number(a.year || 0);

export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

  useEffect(() => {
    (async () => {
      const loaded = await loadKey("projects", []);
      setProjects(Array.isArray(loaded) ? loaded : []);
      setLoading(false);
    })();
  }, []);

  async function persist(updated, okMessage) {
    setProjects(updated);
    const result = await saveKey("projects", updated);
    setStatus(
      result.ok
        ? okMessage
        : `Saved on this device only — the shared save FAILED (${result.error}). Check your JSONBin key in src/config.js.`
    );
  }

  // index === null adds a new credit; otherwise edits that row.
  const saveProject = (project, index = null) => {
    const updated =
      index === null
        ? [project, ...projects]
        : projects.map((p, i) => (i === index ? project : p));
    return persist(
      [...updated].sort(byYearDesc),
      index === null ? "Project added and saved for all visitors." : "Project updated."
    );
  };

  const deleteProject = (index) =>
    persist(projects.filter((_, i) => i !== index), "Project removed.");

  return { projects, loading, status, saveProject, deleteProject };
}
