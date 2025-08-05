import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../auth/firebase";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
} from "firebase/firestore";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/DashboardPage.css";

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = auth.currentUser;

  // Removed target, deadline, notification, showConfetti state
  const [applications, setApplications] = useState<any[]>([]);
  const [openEdit, setOpenEdit] = useState(false);
  const [form, setForm] = useState({
    company: "",
    position: "",
    notes: "",
    status: "Applied",
  });
  const [editId, setEditId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const COLORS: Record<
    "Applied" | "In Process" | "Interview" | "Offer" | "Rejected",
    string
  > = {
    Applied: "#e6d4f4",
    "In Process": "#c5a3e6",
    Interview: "#b6f2c2",
    Offer: "#58d68d",
    Rejected: "#f5b7b1",
  };

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }

    // Removed fetchTarget since target removed

    const unsub = onSnapshot(
      collection(db, "users", user.uid, "applications"),
      (snapshot) => {
        const apps = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setApplications(apps);
      }
    );

    return () => unsub();
  }, [navigate, user]);

  // Removed useEffect for notifications and confetti

  const statusCounts: Record<keyof typeof COLORS, number> = {
    Applied: applications.filter((a) => a.status === "Applied").length,
    "In Process": applications.filter((a) => a.status === "In Process").length,
    Interview: applications.filter((a) => a.status === "Interview").length,
    Offer: applications.filter((a) => a.status === "Offer").length,
    Rejected: applications.filter((a) => a.status === "Rejected").length,
  };

  const chartData = (
    Object.keys(statusCounts) as (keyof typeof statusCounts)[]
  ).map((status) => ({
    name: status,
    value: statusCounts[status],
  }));

  const handleSave = async () => {
    if (!user) return;
    if (!form.company.trim() || !form.position.trim()) {
      alert("Please fill in company and position.");
      return;
    }

    try {
      if (editId) {
        await updateDoc(
          doc(db, "users", user.uid, "applications", editId),
          form
        );
      } else {
        await addDoc(collection(db, "users", user.uid, "applications"), {
          ...form,
          date: new Date().toISOString().split("T")[0],
          createdAt: new Date().toISOString(),
        });
      }
      setOpenEdit(false);
      setEditId(null);
      setForm({ company: "", position: "", notes: "", status: "Applied" });
    } catch (error) {
      alert("Error saving application: " + (error as any).message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, "users", user.uid, "applications", id));
    } catch (error) {
      alert("Error deleting: " + (error as any).message);
    }
  };

  const handleStatusChange = async (
    id: string,
    status: keyof typeof COLORS
  ) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, "users", user.uid, "applications", id), {
        status,
      });
    } catch (error) {
      alert("Error updating status: " + (error as any).message);
    }
  };

  const filteredApps = applications.filter(
    (app) =>
      app.company.toLowerCase().includes(search.toLowerCase()) ||
      app.position.toLowerCase().includes(search.toLowerCase()) ||
      app.notes?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard-wrapper">
      {/* Removed notification and confetti */}

      <div className="dashboard-header">
        <div className="chart-card">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={70}
                label
                animationBegin={0}
                animationDuration={1500}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={COLORS[entry.name as keyof typeof COLORS]}
                    className="pie-slice"
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="title-card">
          <h1>Job Application Tracker</h1>
          <p>Hi, {user?.displayName} 👋</p>
        </div>

        <div className="stats-card">
          <table>
            <tbody>
              <tr style={{ backgroundColor: "#E75480" }}>
                <td>Total</td>
                <td>{applications.length}</td>
              </tr>
              <tr style={{ backgroundColor: COLORS["Applied"] }}>
                <td>Applied</td>
                <td>{statusCounts["Applied"]}</td>
              </tr>
              <tr style={{ backgroundColor: COLORS["In Process"] }}>
                <td>In Process</td>
                <td>{statusCounts["In Process"]}</td>
              </tr>
              <tr style={{ backgroundColor: COLORS["Interview"] }}>
                <td>Interview</td>
                <td>{statusCounts["Interview"]}</td>
              </tr>
              <tr style={{ backgroundColor: COLORS["Rejected"] }}>
                <td>Rejected</td>
                <td>{statusCounts["Rejected"]}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Removed settings icon */}
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search applications..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="add-button-container">
        <button
          className="btn-add-application"
          onClick={() => {
            setForm({
              company: "",
              position: "",
              notes: "",
              status: "Applied",
            });
            setEditId(null);
            setOpenEdit(true);
          }}
        >
          + Add Application
        </button>
      </div>

      <table className="applications-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Date</th>
            <th>Company</th>
            <th>Role</th>
            <th>Status</th>
            <th>Notes</th>
            <th>Delete</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {filteredApps.map((app, index) => (
            <tr
              key={app.id}
              onClick={(e) => {
                if (
                  (e.target as HTMLElement).tagName !== "SELECT" &&
                  (e.target as HTMLElement).tagName !== "I"
                ) {
                  setForm({
                    company: app.company,
                    position: app.position,
                    notes: app.notes || "",
                    status: app.status,
                  });
                  setEditId(app.id);
                  setOpenEdit(true);
                }
              }}
            >
              <td>{index + 1}</td>
              <td>{app.date || ""}</td>
              <td>{app.company}</td>
              <td>{app.position}</td>
              <td>
                <select
                  value={app.status}
                  onChange={(e) =>
                    handleStatusChange(
                      app.id,
                      e.target.value as keyof typeof COLORS
                    )
                  }
                  style={{
                    backgroundColor: COLORS[app.status as keyof typeof COLORS],
                  }}
                >
                  {(Object.keys(COLORS) as (keyof typeof COLORS)[]).map(
                    (status) => (
                      <option key={status}>{status}</option>
                    )
                  )}
                </select>
              </td>
              <td>{app.notes}</td>
              <td>
                <i
                  className="bi bi-trash-fill delete-icon"
                  onClick={() => handleDelete(app.id)}
                ></i>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {openEdit && (
        <div className="custom-overlay">
          <div className="custom-modal">
            <h2>{editId ? "Edit Application" : "Add Application"}</h2>
            <input
              type="text"
              placeholder="Company"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
            <input
              type="text"
              placeholder="Role"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
            />
            <textarea
              placeholder="Notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as keyof typeof COLORS,
                })
              }
            >
              {(Object.keys(COLORS) as (keyof typeof COLORS)[]).map(
                (status) => (
                  <option key={status}>{status}</option>
                )
              )}
            </select>
            <div className="modal-actions">
              <button onClick={handleSave}>Save</button>
              <button onClick={() => setOpenEdit(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
