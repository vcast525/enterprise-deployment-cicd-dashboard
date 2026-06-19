import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  LabelList,
} from "recharts";
import "./App.css";

const API_BASE_URL = "http://127.0.0.1:8000";

const emptyForm = {
  application_name: "",
  environment: "Development",
  release_owner: "",
  deployment_status: "Not Started",
  build_status: "Not Started",
  uat_status: "Not Started",
  deployment_risk: "Low",
  open_defects: 0,
  production_ready: false,
  deployment_date: "",
};

function App() {
  const [deployments, setDeployments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [environmentFilter, setEnvironmentFilter] = useState("");
  const [riskFilter, setRiskFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortField, setSortField] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingDeploymentId, setEditingDeploymentId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const [notification, setNotification] = useState("");
  const [lastRefresh, setLastRefresh] = useState("");

  const riskColors = ["#22c55e", "#eab308", "#f97316", "#ef4444"];
  const defectColors = ["#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16"];

  const statusColors = {
    Deployed: "#22c55e",
    "Ready for Production": "#22c55e",
    "UAT Complete": "#22c55e",
    "In Progress": "#eab308",
    "Ready for UAT": "#eab308",
    "Not Started": "#f97316",
    Failed: "#ef4444",
  };

  const showNotification = (message) => {
    setNotification(message);

    setTimeout(() => {
      setNotification("");
    }, 3000);
  };

  const fetchDeployments = () => {
    fetch(`${API_BASE_URL}/deployments`)
      .then((response) => response.json())
      .then((data) => {
        setDeployments(data);
        setLastRefresh(new Date().toLocaleString());
      })
      .catch((error) => console.error("Error fetching deployments:", error));
  };

  useEffect(() => {
    fetchDeployments();
  }, []);

  const filteredDeployments = deployments
    .filter((deployment) => {
      const matchesSearch = deployment.application_name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesEnvironment =
        environmentFilter === "" || deployment.environment === environmentFilter;

      const matchesRisk =
        riskFilter === "" || deployment.deployment_risk === riskFilter;

      const matchesStatus =
        statusFilter === "" || deployment.deployment_status === statusFilter;

      return matchesSearch && matchesEnvironment && matchesRisk && matchesStatus;
    })
    .sort((a, b) => {
      if (!sortField) return 0;
      return String(a[sortField]).localeCompare(String(b[sortField]));
    });

  const totalDeployments = filteredDeployments.length;

  const productionReadyCount = filteredDeployments.filter(
    (deployment) => deployment.production_ready
  ).length;

  const highRiskCount = filteredDeployments.filter(
    (deployment) => deployment.deployment_risk === "High"
  ).length;

  const totalOpenDefects = filteredDeployments.reduce(
    (total, deployment) => total + deployment.open_defects,
    0
  );

  const riskData = ["Low", "Medium", "High", "Critical"].map((risk) => ({
    name: risk,
    value: filteredDeployments.filter(
      (deployment) => deployment.deployment_risk === risk
    ).length,
  }));

  const statusData = [
    "Deployed",
    "Ready for Production",
    "In Progress",
    "UAT Complete",
    "Ready for UAT",
    "Failed",
    "Not Started",
  ].map((status) => ({
    name: status,
    value: filteredDeployments.filter(
      (deployment) => deployment.deployment_status === status
    ).length,
  }));

  const defectsData = [...filteredDeployments]
    .sort((a, b) => b.open_defects - a.open_defects)
    .slice(0, 5)
    .map((deployment) => ({
      application: deployment.application_name,
      defects: deployment.open_defects,
    }));

  const trendData = Object.values(
    filteredDeployments.reduce((months, deployment) => {
      const date = new Date(deployment.deployment_date);
      const month = date.toLocaleString("en-US", { month: "short" });

      if (!months[month]) {
        months[month] = {
          month,
          deployments: 0,
        };
      }

      months[month].deployments += 1;
      return months;
    }, {})
  );

  const handleFormChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleCreateClick = () => {
    setFormData(emptyForm);
    setEditingDeploymentId(null);
    setShowForm(true);
  };

  const handleEditClick = (deployment) => {
    setFormData({
      application_name: deployment.application_name,
      environment: deployment.environment,
      release_owner: deployment.release_owner,
      deployment_status: deployment.deployment_status,
      build_status: deployment.build_status,
      uat_status: deployment.uat_status,
      deployment_risk: deployment.deployment_risk,
      open_defects: deployment.open_defects,
      production_ready: deployment.production_ready,
      deployment_date: deployment.deployment_date,
    });

    setEditingDeploymentId(deployment.deployment_id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingDeploymentId(null);
    setFormData(emptyForm);
  };

  const handleSaveDeployment = async (event) => {
    event.preventDefault();

    const payload = {
      ...formData,
      open_defects: Number(formData.open_defects),
    };

    const url = editingDeploymentId
      ? `${API_BASE_URL}/deployments/${editingDeploymentId}`
      : `${API_BASE_URL}/deployments`;

    const method = editingDeploymentId ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    setShowForm(false);
    setEditingDeploymentId(null);
    setFormData(emptyForm);
    fetchDeployments();
    showNotification("Deployment saved successfully.");
  };

  const handleDeleteDeployment = async (deploymentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this deployment record?"
    );

    if (!confirmed) return;

    await fetch(`${API_BASE_URL}/deployments/${deploymentId}`, {
      method: "DELETE",
    });

    fetchDeployments();
    showNotification("Deployment deleted successfully.");
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        {notification && (
          <div className="notification-banner">
            {notification}
          </div>
        )}

        <h1>Enterprise Deployment & CI/CD Dashboard</h1>

        <p className="refresh-time">
          Last Updated: {lastRefresh}
        </p>

        <p>
          Deployment readiness, release risk, UAT status, and production
          monitoring dashboard.
        </p>
      </header>

      <section className="metrics-grid">
        <div className="metric-card">
          <h3>Total Deployments</h3>
          <p>{totalDeployments}</p>
        </div>

        <div className="metric-card">
          <h3>Production Ready</h3>
          <p>{productionReadyCount}</p>
        </div>

        <div className="metric-card">
          <h3>High Risk</h3>
          <p>{highRiskCount}</p>
        </div>

        <div className="metric-card">
          <h3>Open Defects</h3>
          <p>{totalOpenDefects}</p>
        </div>
      </section>

      <section className="insights-grid">
        <div className="chart-card">
          <h2>Top Applications by Open Defects</h2>

          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              layout="vertical"
              data={defectsData}
              margin={{ top: 10, right: 45, left: 80, bottom: 10 }}
            >
              <XAxis type="number" />
              <YAxis type="category" dataKey="application" width={180} />
              <Tooltip />
              <Bar dataKey="defects" radius={[0, 8, 8, 0]} barSize={18}>
                {defectsData.map((entry, index) => (
                  <Cell key={`defect-cell-${index}`} fill={defectColors[index]} />
                ))}
                <LabelList dataKey="defects" position="right" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          <div className="chart-legend">
            <span>🔴 Critical Defects</span>
            <span>🟠 High Defects</span>
            <span>🟡 Moderate Defects</span>
            <span>🟢 Lower Defects</span>
          </div>
        </div>

        <div className="chart-card">
          <h2>Monthly Deployment Trend</h2>

          <ResponsiveContainer width="100%" height={320}>
            <LineChart
              data={trendData}
              margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="deployments" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="charts-grid">
        <div className="chart-card">
          <h2>Risk Distribution</h2>

          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={riskData}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
                label
              >
                {riskData.map((entry, index) => (
                  <Cell key={`risk-cell-${index}`} fill={riskColors[index]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="chart-legend">
            <span>🟢 Low Risk</span>
            <span>🟡 Medium Risk</span>
            <span>🟠 High Risk</span>
            <span>🔴 Critical Risk</span>
          </div>
        </div>

        <div className="chart-card">
          <h2>Deployment Status</h2>

          <ResponsiveContainer width="100%" height={350}>
            <BarChart
              layout="vertical"
              data={statusData}
              margin={{ top: 10, right: 45, left: 30, bottom: 10 }}
            >
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={160} />
              <Tooltip />
              <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={16}>
                {statusData.map((entry, index) => (
                  <Cell
                    key={`status-cell-${index}`}
                    fill={statusColors[entry.name]}
                  />
                ))}
                <LabelList dataKey="value" position="right" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          <div className="chart-legend">
            <span>🟢 Complete</span>
            <span>🟡 In Progress</span>
            <span>🟠 Not Started</span>
            <span>🔴 Failed</span>
          </div>
        </div>
      </section>

      <section className="action-bar">
        <button className="primary-button" onClick={handleCreateClick}>
          + New Deployment
        </button>
      </section>

      {showForm && (
        <section className="form-section">
          <h2>
            {editingDeploymentId ? "Edit Deployment" : "Create New Deployment"}
          </h2>

          <form className="deployment-form" onSubmit={handleSaveDeployment}>
            <div className="form-field">
              <label>Application Name</label>
              <input
                name="application_name"
                placeholder="Enter application name"
                value={formData.application_name}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="form-field">
              <label>Release Owner</label>
              <input
                name="release_owner"
                placeholder="Enter release owner"
                value={formData.release_owner}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="form-field">
              <label>Environment</label>
              <select
                name="environment"
                value={formData.environment}
                onChange={handleFormChange}
              >
                <option value="Development">Development</option>
                <option value="QA">QA</option>
                <option value="UAT">UAT</option>
                <option value="Production">Production</option>
              </select>
            </div>

            <div className="form-field">
              <label>Deployment Status</label>
              <select
                name="deployment_status"
                value={formData.deployment_status}
                onChange={handleFormChange}
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Ready for UAT">Ready for UAT</option>
                <option value="UAT Complete">UAT Complete</option>
                <option value="Ready for Production">Ready for Production</option>
                <option value="Deployed">Deployed</option>
                <option value="Failed">Failed</option>
              </select>
            </div>

            <div className="form-field">
              <label>Build Status</label>
              <select
                name="build_status"
                value={formData.build_status}
                onChange={handleFormChange}
              >
                <option value="Not Started">Not Started</option>
                <option value="Running">Running</option>
                <option value="Passed">Passed</option>
                <option value="Failed">Failed</option>
              </select>
            </div>

            <div className="form-field">
              <label>UAT Status</label>
              <select
                name="uat_status"
                value={formData.uat_status}
                onChange={handleFormChange}
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Passed">Passed</option>
                <option value="Failed">Failed</option>
              </select>
            </div>

            <div className="form-field">
              <label>Deployment Risk</label>
              <select
                name="deployment_risk"
                value={formData.deployment_risk}
                onChange={handleFormChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div className="form-field">
              <label>Open Defects</label>
              <input
                name="open_defects"
                type="number"
                min="0"
                value={formData.open_defects}
                onChange={handleFormChange}
              />
            </div>

            <div className="form-field">
              <label>Deployment Date</label>
              <input
                name="deployment_date"
                type="date"
                value={formData.deployment_date}
                onChange={handleFormChange}
                required
              />
            </div>

            <label className="checkbox-label">
              <input
                name="production_ready"
                type="checkbox"
                checked={formData.production_ready}
                onChange={handleFormChange}
              />
              Production Ready
            </label>

            <div className="form-actions">
              <button className="primary-button" type="submit">
                Save Deployment
              </button>

              <button className="secondary-button" type="button" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="filter-section">
        <input
          type="text"
          placeholder="Search Application..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          value={environmentFilter}
          onChange={(e) => setEnvironmentFilter(e.target.value)}
        >
          <option value="">All Environments</option>
          <option value="Development">Development</option>
          <option value="QA">QA</option>
          <option value="UAT">UAT</option>
          <option value="Production">Production</option>
        </select>

        <select value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)}>
          <option value="">All Risks</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="Deployed">Deployed</option>
          <option value="Ready for Production">Ready for Production</option>
          <option value="Ready for UAT">Ready for UAT</option>
          <option value="UAT Complete">UAT Complete</option>
          <option value="In Progress">In Progress</option>
          <option value="Failed">Failed</option>
          <option value="Not Started">Not Started</option>
        </select>

        <select value={sortField} onChange={(e) => setSortField(e.target.value)}>
          <option value="">Sort By</option>
          <option value="application_name">Application</option>
          <option value="environment">Environment</option>
          <option value="deployment_risk">Risk</option>
          <option value="deployment_status">Status</option>
        </select>

        <button
          onClick={() => {
            setSearchTerm("");
            setEnvironmentFilter("");
            setRiskFilter("");
            setStatusFilter("");
            setSortField("");
          }}
        >
          Clear Filters
        </button>
      </section>

      <section className="table-section">
        <div className="table-header">
          <h2>Deployment Records</h2>

          <div className="table-legend">
            <span>🟢 Healthy</span>
            <span>🟡 Medium</span>
            <span>🟠 High</span>
            <span>🔴 Critical</span>
          </div>
        </div>

        <table className="deployment-table">
          <thead>
            <tr>
              <th>Application</th>
              <th>Environment</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Build</th>
              <th>UAT</th>
              <th>Risk</th>
              <th>Defects</th>
              <th>Prod Ready</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredDeployments.length === 0 ? (
              <tr>
                <td colSpan="10" className="empty-state">
                  No deployment records found. Try adjusting your filters.
                </td>
              </tr>
            ) : (
              filteredDeployments.map((deployment) => (
                <tr key={deployment.deployment_id}>
                  <td>{deployment.application_name}</td>
                  <td>{deployment.environment}</td>
                  <td>{deployment.release_owner}</td>
                  <td>
                    <span
                      className={`status-badge ${deployment.deployment_status
                        .toLowerCase()
                        .replaceAll(" ", "-")}`}
                    >
                      {deployment.deployment_status}
                    </span>
                  </td>
                  <td>{deployment.build_status}</td>
                  <td>{deployment.uat_status}</td>
                  <td>
                    <span
                      className={`risk-badge ${deployment.deployment_risk.toLowerCase()}`}
                    >
                      {deployment.deployment_risk}
                    </span>
                  </td>
                  <td>{deployment.open_defects}</td>
                  <td>{deployment.production_ready ? "Yes" : "No"}</td>
                  <td>
                    <button
                      className="small-button"
                      onClick={() => handleEditClick(deployment)}
                    >
                      Edit
                    </button>

                    <button
                      className="danger-button"
                      onClick={() =>
                        handleDeleteDeployment(deployment.deployment_id)
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default App;