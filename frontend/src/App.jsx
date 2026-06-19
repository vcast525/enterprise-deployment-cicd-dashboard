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

function App() {
  const [deployments, setDeployments] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [environmentFilter, setEnvironmentFilter] = useState("");
  const [riskFilter, setRiskFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortField, setSortField] = useState("");

  const riskColors = ["#22c55e", "#eab308", "#f97316", "#ef4444"];

  const defectColors = [
    "#ef4444",
    "#f97316",
    "#f59e0b",
    "#eab308",
    "#84cc16",
  ];

  const statusColors = {
    Deployed: "#22c55e",
    "Ready for Production": "#22c55e",
    "UAT Complete": "#22c55e",
    "In Progress": "#eab308",
    "Ready for UAT": "#eab308",
    "Not Started": "#f97316",
    Failed: "#ef4444",
  };

  useEffect(() => {
    fetch("http://127.0.0.1:8000/deployments")
      .then((response) => response.json())
      .then((data) => setDeployments(data))
      .catch((error) => console.error("Error fetching deployments:", error));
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

      return (
        matchesSearch &&
        matchesEnvironment &&
        matchesRisk &&
        matchesStatus
      );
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

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Enterprise Deployment & CI/CD Dashboard</h1>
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
                  <Cell
                    key={`defect-cell-${index}`}
                    fill={defectColors[index]}
                  />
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

        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
        >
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
            </tr>
          </thead>

          <tbody>
            {filteredDeployments.map((deployment) => (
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
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default App;