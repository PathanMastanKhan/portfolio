import { useState } from "react";
import { motion } from "framer-motion";

import { styles } from "../styles";
import { SectionWrapper } from "../hoc";
import { fadeIn, textVariant } from "../utils/motion";
import { useAdmin } from "../hooks/useAdmin";
import { useProjects } from "../hooks/useProjects";

const TYPES = ["Movie", "Web Series"];
const EMPTY = { projectNo: "", year: "", title: "", role: "", days: "", type: "Movie", note: "" };

const inputCls =
  "w-full bg-tertiary border border-line text-white-100 px-3 py-2 text-[14px] outline-none focus:border-gold";
const labelCls =
  "font-mono text-[11px] uppercase tracking-[0.14em] text-gold mb-1 block";

const ProjectsSection = () => {
  const { isAdmin } = useAdmin();
  const rowGrid = isAdmin
    ? "grid grid-cols-1 md:grid-cols-[56px_1.6fr_70px_1.3fr_90px_110px_130px] gap-x-5 gap-y-1"
    : "grid grid-cols-1 md:grid-cols-[56px_1.6fr_70px_1.3fr_90px_110px] gap-x-5 gap-y-1";
  const { projects, loading, status, saveProject, deleteProject } = useProjects();
  const [form, setForm] = useState(null); // null = closed
  const [editIndex, setEditIndex] = useState(null);
  const [error, setError] = useState("");

  const openAdd = () => {
    setForm(EMPTY);
    setEditIndex(null);
    setError("");
  };
  const openEdit = (i) => {
    setForm({ ...EMPTY, ...projects[i], type: TYPES.includes(projects[i].type) ? projects[i].type : "Movie" });
    setEditIndex(i);
    setError("");
  };
  const closeForm = () => {
    setForm(null);
    setEditIndex(null);
    setError("");
  };
  const change = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setError("");
  };

  const submit = async () => {
    const clean = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, String(v).trim()])
    );
    if (!clean.title) return setError("Enter the movie name.");
    if (!/^\d{4}$/.test(clean.year)) return setError("Enter a 4-digit year, like 2026.");
    await saveProject(clean, editIndex);
    closeForm();
  };

  const handleDelete = async (i) => {
    if (!confirm("Delete this project? This can't be undone.")) return;
    await deleteProject(i);
  };

  return (
    <>
      <motion.div variants={textVariant()} className="text-center">
        <p className={styles.sectionSubText}>Credits — Movies · Web Series</p>
        <h2 className={styles.sectionHeadText}>Projects</h2>
      </motion.div>

      {!loading && projects.length === 0 && (
        <p className="mt-14 border border-line bg-primary py-10 px-6 text-center font-mono text-[12px] uppercase tracking-[0.14em] text-secondary">
          {isAdmin ? "No projects yet — add your first one below." : "Projects will be listed here soon."}
        </p>
      )}

      {projects.length > 0 && (
        <div className="mt-14 border border-line bg-primary">
          {/* column headings (hidden on phones) */}
          <div className={`${rowGrid} hidden md:grid py-3 px-6 bg-black-100 border-b border-line font-mono text-[11px] uppercase tracking-[0.14em] text-gold`}>
            <span>No.</span>
            <span>Movie name</span>
            <span>Year</span>
            <span>My role</span>
            <span>Days</span>
            <span>Type</span>
            {isAdmin && <span className="text-right">Actions</span>}
          </div>

          {projects.map((p, i) => (
            <motion.div
              key={`${p.title}-${p.year}-${i}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(i, 6) * 0.06 }}
              className={`${rowGrid} items-center py-4 px-6 border-b border-line last:border-b-0 hover:bg-black-100 transition-colors`}
            >
              <span className="font-mono text-[13px] text-gold">
                {p.projectNo || String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-white-100 text-[26px] tracking-wide leading-none">
                  {p.title}
                </h3>
                {p.note && <p className="font-mono text-[11px] text-secondary mt-1">{p.note}</p>}
              </div>
              <span className="font-mono text-[13px] text-secondary">
                <span className="md:hidden text-gold">Year: </span>
                {p.year}
              </span>
              <span className="text-white-100 font-semibold">
                <span className="md:hidden font-mono text-[11px] uppercase tracking-[0.1em] text-gold font-normal">Role: </span>
                {p.role}
              </span>
              <span className="text-white-100">
                <span className="md:hidden font-mono text-[11px] uppercase tracking-[0.1em] text-gold">Days: </span>
                {p.days ? `${p.days} ${Number(p.days) === 1 ? "day" : "days"}` : "—"}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-secondary">
                {p.type}
              </span>
              {isAdmin && (
                <div className="flex gap-4 md:justify-end font-mono text-[11px] uppercase tracking-[0.08em]">
                  <button onClick={() => openEdit(i)} className="text-gold hover:text-white-100 transition-colors">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(i)} className="text-secondary hover:text-velvet transition-colors">
                    Delete
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {isAdmin && (
        <div className="mt-9 flex flex-col items-start gap-4">
          {form === null ? (
            <button
              onClick={openAdd}
              className="font-mono text-[13px] uppercase tracking-[0.08em] border border-gold text-gold px-6 py-3 hover:bg-gold hover:text-primary transition-colors"
            >
              + Add Project
            </button>
          ) : (
            <div className="w-full max-w-[760px] bg-black-100 border border-line p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-gold mb-4">
                {editIndex === null ? "New project" : "Edit project"}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Movie name</label>
                  <input className={inputCls} value={form.title} onChange={change("title")} placeholder="Film or show name" />
                </div>
                <div>
                  <label className={labelCls}>Project number</label>
                  <input className={inputCls} value={form.projectNo} onChange={change("projectNo")} placeholder="01" />
                </div>
                <div>
                  <label className={labelCls}>Year</label>
                  <input className={inputCls} value={form.year} onChange={change("year")} placeholder="2026" inputMode="numeric" maxLength={4} />
                </div>
                <div>
                  <label className={labelCls}>My role</label>
                  <input className={inputCls} value={form.role} onChange={change("role")} placeholder="Character or role name" />
                </div>
                <div>
                  <label className={labelCls}>No. of days</label>
                  <input className={inputCls} value={form.days} onChange={change("days")} placeholder="18" inputMode="numeric" maxLength={3} />
                </div>
                <div>
                  <label className={labelCls}>Type</label>
                  <select className={inputCls} value={form.type} onChange={change("type")}>
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Director / production house (optional)</label>
                  <input className={inputCls} value={form.note} onChange={change("note")} placeholder="Director or production house" />
                </div>
              </div>

              {error && <p className="font-mono text-[12px] text-velvet mt-4">{error}</p>}

              <div className="mt-5 flex gap-3">
                <button
                  onClick={submit}
                  className="font-mono text-[13px] uppercase tracking-[0.08em] bg-gold text-primary font-bold px-6 py-3 hover:bg-white-100 transition-colors"
                >
                  {editIndex === null ? "Add project" : "Save changes"}
                </button>
                <button
                  onClick={closeForm}
                  className="font-mono text-[13px] uppercase tracking-[0.08em] border border-line text-secondary px-6 py-3 hover:text-white-100 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {status && <p className="font-mono text-[12px] text-secondary max-w-[52ch]">{status}</p>}
        </div>
      )}
    </>
  );
};

export default SectionWrapper(ProjectsSection, "projects");
