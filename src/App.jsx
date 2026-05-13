import { useEffect, useMemo, useState } from "react";
import { initializeApp } from "firebase/app";
import { getDatabase, onValue, ref, set } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCZ2QCRFf0rhLPaXitjlBa-oYTdErY3MaE",
  authDomain: "medicine-tracker-4ff53.firebaseapp.com",
  databaseURL: "https://medicine-tracker-4ff53-default-rtdb.firebaseio.com",
  projectId: "medicine-tracker-4ff53",
  storageBucket: "medicine-tracker-4ff53.firebasestorage.app",
  messagingSenderId: "297869064780",
  appId: "1:297869064780:web:0b70473eb82c226f3c12e9",
  measurementId: "G-3LXWHW5DEX"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const schedule = [
  "Before Breakfast",
  "After Breakfast",
  "After Lunch",
  "Before Dinner",
  "After Dinner"
];

function generateDates() {
  const dates = [];
  const start = new Date("2026-05-13");
  const end = new Date("2026-06-13");

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    dates.push(new Date(d).toISOString().split("T")[0]);
  }

  return dates;
}

export default function App() {
  const dates = useMemo(() => generateDates(), []);
  const [progress, setProgress] = useState({});

  useEffect(() => {
    const progressRef = ref(database, "medicine-tracker-progress");

    onValue(progressRef, (snapshot) => {
      const data = snapshot.val();

      if (data) {
        setProgress(data);
      }
    });
  }, []);

  const toggleCheck = async (date, medicineTime) => {
    const updated = {
      ...progress,
      [date]: {
        ...(progress[date] || {}),
        [medicineTime]: !progress?.[date]?.[medicineTime]
      }
    };

    setProgress(updated);

    await set(ref(database, "medicine-tracker-progress"), updated);
  };

  const totalBoxes = dates.length * schedule.length;

  const completed = Object.values(progress).reduce((acc, day) => {
    return acc + Object.values(day || {}).filter(Boolean).length;
  }, 0);

  const percentage = Math.round((completed / totalBoxes) * 100);

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(to bottom right, #ffe4ec, #fff0f5, #f3e8ff)",
        padding: "20px",
        fontFamily: "Arial"
      }}
    >
      <div
        style={{
          maxWidth: "1100px",
          margin: "auto",
          background: "rgba(255,255,255,0.8)",
          borderRadius: "25px",
          padding: "25px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
        }}
      >
        <h1
          style={{
            textAlign: "center",
            color: "#ec4899",
            fontSize: "40px"
          }}
        >
          🌸 Medicine Tracker 🌸
        </h1>

        <p
          style={{
            textAlign: "center",
            color: "#f472b6"
          }}
        >
          13 May 2026 → 13 June 2026
        </p>

        <div
          style={{
            marginTop: "20px",
            marginBottom: "25px",
            background: "#ffe4ec",
            padding: "15px",
            borderRadius: "20px"
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "10px"
            }}
          >
            <span style={{ color: "#db2777", fontWeight: "bold" }}>
              Overall Progress 💖
            </span>

            <span style={{ color: "#f472b6" }}>{percentage}%</span>
          </div>

          <div
            style={{
              width: "100%",
              height: "16px",
              background: "#fbcfe8",
              borderRadius: "999px",
              overflow: "hidden"
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${percentage}%`,
                background:
                  "linear-gradient(to right, #f472b6, #fb7185)",
                transition: "0.5s"
              }}
            />
          </div>

          <p
            style={{
              marginTop: "10px",
              color: "#6b7280",
              fontSize: "13px"
            }}
          >
            {completed} / {totalBoxes} medicines completed ✨
          </p>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "900px"
            }}
          >
            <thead>
              <tr style={{ background: "#f9a8d4" }}>
                <th style={tableHeader}>Date</th>

                {schedule.map((item) => (
                  <th key={item} style={tableHeader}>
                    {item}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {dates.map((date, index) => {
                const prettyDate = new Date(date).toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "short"
                  }
                );

                return (
                  <tr
                    key={date}
                    style={{
                      background:
                        index % 2 === 0 ? "#fff1f2" : "white"
                    }}
                  >
                    <td style={tableCell}>
                      <b style={{ color: "#db2777" }}>
                        {prettyDate}
                      </b>
                    </td>

                    {schedule.map((item) => {
                      const checked =
                        progress?.[date]?.[item] || false;

                      return (
                        <td key={item} style={tableCell}>
                          <button
                            onClick={() =>
                              toggleCheck(date, item)
                            }
                            style={{
                              width: "40px",
                              height: "40px",
                              borderRadius: "999px",
                              border: "none",
                              cursor: "pointer",
                              fontSize: "18px",
                              background: checked
                                ? "#f472b6"
                                : "#ffffff",
                              boxShadow:
                                "0 4px 10px rgba(0,0,0,0.1)"
                            }}
                          >
                            {checked ? "💗" : "☁️"}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p
          style={{
            textAlign: "center",
            marginTop: "25px",
            color: "#f472b6"
          }}
        >
          Made with love & sparkles ✨🌷
        </p>
      </div>
    </div>
  );
}

const tableHeader = {
  padding: "14px",
  color: "#831843",
  fontWeight: "bold"
};

const tableCell = {
  padding: "12px",
  textAlign: "center"
};