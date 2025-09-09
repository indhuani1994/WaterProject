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
import "./OrderGraph.css";

const OrderGraph = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    console.log(token);
    

    axios.get("http://localhost:4000/api/order-graph", {
        headers: { token },
      })
      .then((res) => {
        if (res.data.success) {
          const formatted = res.data.data.map((item) => ({
            name: `${item.title} (${item.category})`,
            orders: item.orderCount,
          }));
          setData(formatted);
        
          
        }
      })
      .catch((err) => console.error("Error fetching order graph:", err));
  }, []);

    console.log(setData);

  return (
    <div className="order-graph-container">
      <div className="order-graph-header">
        <h2>📦 Orders by Product & Category</h2>
      </div>

      <div className="order-graph-chart">
        <ResponsiveContainer>
          <BarChart data={data} barSize={40}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis
              dataKey="name"
              angle={-25}
              textAnchor="end"
              height={80}
              interval={0}
              tick={{ fill: "#6B7280", fontSize: 12 }}
            />
            <YAxis tick={{ fill: "#6B7280", fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="orders" fill="#10B981" radius={[10, 10, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default OrderGraph;
