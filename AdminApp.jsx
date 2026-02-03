import React, { useState, useEffect } from 'react';
import { initializeApp } from "firebase/app";
import { getDatabase, ref, update, onValue } from "firebase/database";

// --- FIREBASE CONFIG (SAME AS USER APP) ---
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "SENDER_ID",
  appId: "APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// --- ADMIN STYLES ---
const theme = {
  bg: "#121212", card: "#1e1e1e", text: "#fff", primary: "#00ff00",
  danger: "#ff4444", warning: "#ffbb33"
};

const styles = {
  container: { backgroundColor: theme.bg, minHeight: "100vh", color: theme.text, fontFamily: "'Poppins', sans-serif", padding: "20px" },
  card: { backgroundColor: theme.card, padding: "20px", borderRadius: "8px", marginBottom: "15px", boxShadow: "0 2px 4px rgba(0,0,0,0.3)" },
  input: { width: "100%", padding: "10px", marginBottom: "10px", backgroundColor: "#333", border: "none", color: "white", borderRadius: "4px" },
  btn: { padding: "10px 20px", backgroundColor: theme.primary, border: "none", fontWeight: "bold", cursor: "pointer", borderRadius: "4px" },
  table: { width: "100%", borderCollapse: "collapse", marginTop: "10px" },
  th: { textAlign: "left", padding: "10px", borderBottom: "1px solid #333", color: theme.primary },
  td: { padding: "10px", borderBottom: "1px solid #333" },
  actionBtn: (color) => ({ padding: "5px 10px", backgroundColor: color, color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px", marginRight: "5px" })
};

export default function AdminApp() {
  const [auth, setAuth] = useState(false);
  const [tab, setTab] = useState("drivers"); // drivers, users
  const [data, setData] = useState({ drivers: {}, users: {} });
  const [creds, setCreds] = useState({ email: "", pass: "" });

  // Fetch Data on Auth
  useEffect(() => {
    if (auth) {
      onValue(ref(db), (snap) => {
        const val = snap.val();
        if (val) {
          setData({ drivers: val.drivers || {}, users: val.users || {} });
        }
      });
    }
  }, [auth]);

  const handleLogin = () => {
    // Check against firebase 'admins' node
    const adminRef = ref(db, 'admins');
    onValue(adminRef, (snap) => {
        const admins = snap.val();
        let isValid = false;
        if(admins) {
            Object.values(admins).forEach(admin => {
                if(admin.email === creds.email && admin.password === creds.pass) isValid = true;
            });
        }
        if(isValid) setAuth(true);
        else alert("Invalid Admin Credentials");
    }, {onlyOnce: true});
  };

  const toggleBlockUser = (uid, currentStatus) => {
    update(ref(db, `users/${uid}`), { isBlocked: !currentStatus });
  };

  const toggleDriverStatus = (uid, currentStatus) => {
    update(ref(db, `drivers/${uid}`), { isApproved: !currentStatus });
  };

  if (!auth) {
    return (
      <div style={{ ...styles.container, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div style={{ ...styles.card, width: "400px", textAlign: "center" }}>
          <h2 style={{color: theme.primary}}>Admin Panel</h2>
          <input style={styles.input} placeholder="Admin Email" onChange={e => setCreds({...creds, email: e.target.value})} />
          <input type="password" style={styles.input} placeholder="Password" onChange={e => setCreds({...creds, pass: e.target.value})} />
          <button style={styles.btn} onClick={handleLogin}>Login</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px"}}>
        <h1 style={{margin: 0}}>RidePartner <span style={{color: theme.primary}}>Admin</span></h1>
        <button style={{...styles.btn, backgroundColor: "#333", color: "white"}} onClick={() => setAuth(false)}>Logout</button>
      </div>

      <div style={{marginBottom: "20px"}}>
        <button style={{...styles.btn, backgroundColor: tab === "drivers" ? theme.primary : "#333", marginRight: "10px"}} onClick={() => setTab("drivers")}>Manage Drivers</button>
        <button style={{...styles.btn, backgroundColor: tab === "users" ? theme.primary : "#333"}} onClick={() => setTab("users")}>Manage Users</button>
      </div>

      <div style={styles.card}>
        <h3>{tab === "drivers" ? "Driver Fleet" : "Registered Users"}</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID/Name</th>
              <th style={styles.th}>Details</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {tab === "drivers" ? (
              Object.entries(data.drivers).map(([uid, driver]) => (
                <tr key={uid}>
                  <td style={styles.td}>
                    <strong>{driver.name}</strong><br/>
                    <small style={{color: "#888"}}>{uid}</small>
                  </td>
                  <td style={styles.td}>
                    {driver.carDetails ? `${driver.carDetails.name} (${driver.carDetails.number})` : "No Car"}
                  </td>
                  <td style={styles.td}>
                    <span style={{color: driver.isApproved ? theme.primary : theme.danger}}>
                      {driver.isApproved ? "Approved" : "Disabled"}
                    </span>
                    <br/>
                    <small>{driver.isOnline ? "Online" : "Offline"}</small>
                  </td>
                  <td style={styles.td}>
                    <button 
                      style={styles.actionBtn(driver.isApproved ? theme.danger : theme.primary)}
                      onClick={() => toggleDriverStatus(uid, driver.isApproved)}
                    >
                      {driver.isApproved ? "Disable" : "Enable"}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              Object.entries(data.users).map(([uid, user]) => (
                <tr key={uid}>
                  <td style={styles.td}>{user.name}<br/><small style={{color:"#888"}}>{uid}</small></td>
                  <td style={styles.td}>User</td>
                  <td style={styles.td}>
                    <span style={{color: user.isBlocked ? theme.danger : theme.primary}}>
                        {user.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button 
                      style={styles.actionBtn(user.isBlocked ? theme.primary : theme.danger)}
                      onClick={() => toggleBlockUser(uid, user.isBlocked)}
                    >
                      {user.isBlocked ? "Unblock" : "Block"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
