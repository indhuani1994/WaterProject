import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import "./StockGraph.css"; // import CSS file

const StockGraph = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios
      .get("http://localhost:4000/api/product/stock-graph", {
        headers: { token },
      })
      .then((res) => {
        if (res.data.success) {
          const formatted = res.data.data.map((item) => ({
            name: `${item.title} (${item.category})`,
            stock: item.stock,
          }));
          setData(formatted);
        }
      })
      .catch((err) => console.error("Error fetching stock graph:", err));
  }, []);

  return (
    <div className="stock-graph-container">
      <div className="stock-graph-header">
        <h2>📊 Stock Overview</h2>
        <span>Updated {new Date().toLocaleDateString()}</span>
      </div>

      <div className="stock-graph-chart">
        <ResponsiveContainer>
          <BarChart data={data} barSize={40}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <defs>
              <linearGradient id="colorStock" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.9} />
                <stop offset="95%" stopColor="#818CF8" stopOpacity={0.7} />
              </linearGradient>
            </defs>

            <XAxis
              dataKey="name"
              angle={-25}
              textAnchor="end"
              height={80}
              interval={0}
              tick={{ fill: "#6B7280", fontSize: 12 }}
            />
            <YAxis tick={{ fill: "#6B7280", fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                borderRadius: "10px",
                border: "1px solid #E5E7EB",
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
              }}
            />
            <Legend />
            <Bar dataKey="stock" fill="url(#colorStock)" radius={[10, 10, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StockGraph;
