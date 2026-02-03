import React, { useState, useEffect } from 'react';
import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, push, onValue, update, remove } from "firebase/database";

// --- FIREBASE CONFIG (PASTE YOURS HERE) ---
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

// --- STYLES (UBER DARK THEME) ---
const theme = {
  bg: "#000000",
  card: "#1e1e1e",
  text: "#ffffff",
  subText: "#a0a0a0",
  primary: "#00ff00", // Neon Green
  danger: "#ff4444",
  fontHead: "'Poppins', sans-serif",
  fontBody: "'Roboto', sans-serif",
};

const styles = {
  container: { backgroundColor: theme.bg, minHeight: "100vh", fontFamily: theme.fontBody, color: theme.text, padding: "20px", paddingBottom: "80px" },
  header: { fontFamily: theme.fontHead, fontSize: "24px", fontWeight: "bold", marginBottom: "20px", color: theme.text },
  card: { backgroundColor: theme.card, borderRadius: "12px", padding: "16px", marginBottom: "16px", boxShadow: "0 4px 6px rgba(0,0,0,0.5)" },
  input: { width: "100%", padding: "14px", marginBottom: "12px", borderRadius: "8px", border: "none", backgroundColor: "#333", color: "white", fontSize: "16px" },
  btn: { width: "100%", padding: "14px", borderRadius: "8px", border: "none", backgroundColor: theme.primary, color: "black", fontSize: "16px", fontWeight: "bold", cursor: "pointer", marginTop: "10px" },
  btnSec: { backgroundColor: "#333", color: "white" },
  btnDanger: { backgroundColor: theme.danger, color: "white" },
  label: { display: "block", marginBottom: "5px", color: theme.subText, fontSize: "12px" },
  statusBadge: (online) => ({ display: "inline-block", padding: "4px 8px", borderRadius: "4px", backgroundColor: online ? theme.primary : "#444", color: online ? "black" : "white", fontSize: "12px", fontWeight: "bold" }),
  carImg: { width: "100%", height: "150px", objectFit: "cover", borderRadius: "8px", marginBottom: "10px" },
  nav: { position: "fixed", bottom: 0, left: 0, width: "100%", backgroundColor: theme.card, padding: "15px", textAlign: "center", borderTop: "1px solid #333" },
  icon: { marginRight: "8px" }
};

// --- INJECT FONTS & ICONS ---
const InjectAssets = () => {
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    const font = document.createElement("link");
    font.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@600&family=Roboto:wght@400;500&display=swap";
    font.rel = "stylesheet";
    document.head.appendChild(font);
  }, []);
  return null;
};

// --- COMPONENT: USER APP ---
export default function UserApp() {
  const [view, setView] = useState("auth"); // auth, user, driver
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("user");

  // --- AUTH HANDLERS ---
  const handleLogin = (id, type) => {
    // Simple ID-based login simulation
    const userRef = ref(db, `${type}s/${id}`);
    onValue(userRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        if (data.isBlocked) {
          alert("Account Blocked by Admin");
          return;
        }
        setUser({ ...data, uid: id });
        setRole(type);
        setView(type === "driver" ? "driver-dash" : "user-dash");
      } else {
        alert("User not found. Please register.");
      }
    }, { onlyOnce: true });
  };

  const handleRegister = (id, name, type) => {
    const newUser = { name, isBlocked: false, joined: Date.now() };
    if (type === "driver") {
      newUser.isApproved = true; // Auto-approve for demo, usually admin does this
      newUser.isOnline = false;
    }
    set(ref(db, `${type}s/${id}`), newUser).then(() => {
      handleLogin(id, type);
    });
  };

  return (
    <div style={styles.container}>
      <InjectAssets />
      
      {view === "auth" && <AuthScreen onLogin={handleLogin} onRegister={handleRegister} />}
      
      {view === "user-dash" && user && (
        <UserDashboard user={user} logout={() => setView("auth")} />
      )}
      
      {view === "driver-dash" && user && (
        <DriverDashboard user={user} logout={() => setView("auth")} />
      )}
    </div>
  );
}

// --- SUB-COMPONENT: AUTH ---
const AuthScreen = ({ onLogin, onRegister }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState("user");
  const [formData, setFormData] = useState({ id: "", name: "" });

  return (
    <div style={{ maxWidth: "400px", margin: "0 auto", paddingTop: "50px" }}>
      <h1 style={{ ...styles.header, textAlign: "center", fontSize: "32px" }}>RidePartner</h1>
      <div style={styles.card}>
        <div style={{ display: "flex", marginBottom: "20px", backgroundColor: "#333", borderRadius: "8px" }}>
          <button onClick={() => setRole("user")} style={{ flex: 1, padding: "10px", border: "none", background: role === "user" ? theme.primary : "transparent", color: role === "user" ? "black" : "white", borderRadius: "8px", fontWeight: "bold" }}>Passenger</button>
          <button onClick={() => setRole("driver")} style={{ flex: 1, padding: "10px", border: "none", background: role === "driver" ? theme.primary : "transparent", color: role === "driver" ? "black" : "white", borderRadius: "8px", fontWeight: "bold" }}>Driver</button>
        </div>

        <h2 style={{ ...styles.header, fontSize: "18px" }}>{isLogin ? "Welcome Back" : `Join as ${role === 'user' ? 'Passenger' : 'Driver'}`}</h2>
        
        <input 
          style={styles.input} 
          placeholder="Phone Number / ID" 
          value={formData.id}
          onChange={(e) => setFormData({...formData, id: e.target.value})}
        />
        {!isLogin && (
          <input 
            style={styles.input} 
            placeholder="Full Name" 
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
        )}

        <button 
          style={styles.btn} 
          onClick={() => isLogin ? onLogin(formData.id, role) : onRegister(formData.id, formData.name, role)}
        >
          {isLogin ? "Login" : "Register"}
        </button>

        <p style={{ textAlign: "center", marginTop: "15px", color: theme.subText, cursor: "pointer" }} onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? "New here? Create account" : "Already have an account? Login"}
        </p>
      </div>
    </div>
  );
};

// --- SUB-COMPONENT: USER DASHBOARD ---
const UserDashboard = ({ user, logout }) => {
  const [drivers, setDrivers] = useState([]);
  const [rideDetails, setRideDetails] = useState({ pickup: "", drop: "" });
  const [activeRide, setActiveRide] = useState(null);

  // Load available drivers
  useEffect(() => {
    const driversRef = ref(db, 'drivers');
    onValue(driversRef, (snapshot) => {
      const data = snapshot.val();
      const onlineList = [];
      for (let id in data) {
        if (data[id].isOnline && data[id].isApproved && data[id].carDetails) {
          onlineList.push({ id, ...data[id] });
        }
      }
      setDrivers(onlineList);
    });

    // Watch my rides
    const ridesRef = ref(db, 'rides');
    onValue(ridesRef, (snapshot) => {
      const data = snapshot.val();
      const myRide = Object.entries(data || {}).find(([key, val]) => val.userId === user.uid && val.status !== 'completed');
      if (myRide) setActiveRide({ id: myRide[0], ...myRide[1] });
      else setActiveRide(null);
    });
  }, [user.uid]);

  const requestRide = (driverId) => {
    if (!rideDetails.pickup || !rideDetails.drop) return alert("Enter locations");
    const rideReq = {
      userId: user.uid,
      userName: user.name,
      driverId: driverId,
      pickup: rideDetails.pickup,
      drop: rideDetails.drop,
      status: "pending", // pending, accepted, completed
      timestamp: Date.now()
    };
    push(ref(db, 'rides'), rideReq);
  };

  const cancelRide = () => {
    if (activeRide) remove(ref(db, `rides/${activeRide.id}`));
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={styles.header}>Where to?</h2>
        <button onClick={logout} style={{ ...styles.btnSec, width: "auto", padding: "8px 12px" }}>Exit</button>
      </div>

      {/* Active Ride Status Card */}
      {activeRide && (
        <div style={{ ...styles.card, border: `1px solid ${theme.primary}` }}>
          <h3 style={{ color: theme.primary, margin: 0 }}><i className="fas fa-car" /> Ride Status: {activeRide.status.toUpperCase()}</h3>
          <p style={{ color: theme.subText }}>Pickup: {activeRide.pickup}</p>
          <p style={{ color: theme.subText }}>Drop: {activeRide.drop}</p>
          {activeRide.status === 'pending' && <p>Waiting for driver to accept...</p>}
          {activeRide.status === 'accepted' && <h3 style={{color: theme.primary}}>Driver is coming!</h3>}
          <button style={styles.btnDanger} onClick={cancelRide}>Cancel Ride</button>
        </div>
      )}

      {/* Booking Form */}
      {!activeRide && (
        <>
          <div style={styles.card}>
            <input style={styles.input} placeholder="📍 Pickup Location" onChange={e => setRideDetails({...rideDetails, pickup: e.target.value})} />
            <input style={styles.input} placeholder="🏁 Drop Location" onChange={e => setRideDetails({...rideDetails, drop: e.target.value})} />
          </div>

          <h3 style={{color: theme.subText, fontSize: "14px"}}>AVAILABLE RIDES</h3>
          {drivers.length === 0 ? <p style={{color: theme.subText}}>No drivers online currently.</p> : 
            drivers.map(d => (
              <div key={d.id} style={styles.card}>
                <div style={{display: "flex", gap: "10px"}}>
                  <img src={d.carDetails.image} alt="car" style={{width: "80px", height: "60px", borderRadius: "6px", objectFit: "cover"}} />
                  <div style={{flex: 1}}>
                    <h4 style={{margin: 0}}>{d.carDetails.name}</h4>
                    <span style={{fontSize: "12px", color: theme.subText}}>{d.carDetails.model} • {d.carDetails.number}</span>
                  </div>
                  <button style={{...styles.btn, width: "auto", padding: "0 20px"}} onClick={() => requestRide(d.id)}>Book</button>
                </div>
              </div>
            ))
          }
        </>
      )}
    </div>
  );
};

// --- SUB-COMPONENT: DRIVER DASHBOARD ---
const DriverDashboard = ({ user, logout }) => {
  const [car, setCar] = useState(user.carDetails || null);
  const [online, setOnline] = useState(user.isOnline || false);
  const [request, setRequest] = useState(null);
  const [form, setForm] = useState({ name: "", model: "", type: "Sedan", number: "", image: "" });

  // Sync state and listen for requests
  useEffect(() => {
    // Listen to my own driver profile updates
    onValue(ref(db, `drivers/${user.uid}`), (snap) => {
      const val = snap.val();
      if(val) {
        setOnline(val.isOnline);
        setCar(val.carDetails);
      }
    });

    // Listen for Ride Requests assigned to me
    const ridesRef = ref(db, 'rides');
    onValue(ridesRef, (snapshot) => {
      const data = snapshot.val();
      const myJob = Object.entries(data || {}).find(([key, val]) => val.driverId === user.uid && val.status !== 'completed');
      if (myJob) setRequest({ id: myJob[0], ...myJob[1] });
      else setRequest(null);
    });
  }, [user.uid]);

  const toggleOnline = () => {
    if (!car) return alert("Add car details first");
    update(ref(db, `drivers/${user.uid}`), { isOnline: !online });
  };

  const saveCar = () => {
    if(!form.name || !form.number || !form.image) return alert("Fill all details");
    update(ref(db, `drivers/${user.uid}`), { carDetails: form });
  };

  const handleRide = (status) => {
    if (status === 'reject') {
        // In a real app, reassign. Here, we just remove the request.
        remove(ref(db, `rides/${request.id}`));
    } else if (status === 'completed') {
        update(ref(db, `rides/${request.id}`), { status: 'completed' });
        // Driver goes back to available?
    } else {
        update(ref(db, `rides/${request.id}`), { status });
    }
  };

  if (!car) {
    return (
      <div style={styles.container}>
        <h2 style={styles.header}>Add Your Vehicle</h2>
        <div style={styles.card}>
          <label style={styles.label}>Car Name</label>
          <input style={styles.input} placeholder="e.g. Toyota Camry" onChange={e => setForm({...form, name: e.target.value})} />
          <label style={styles.label}>Model Year</label>
          <input style={styles.input} placeholder="e.g. 2020" onChange={e => setForm({...form, model: e.target.value})} />
          <label style={styles.label}>Car Number</label>
          <input style={styles.input} placeholder="e.g. AB-123-CD" onChange={e => setForm({...form, number: e.target.value})} />
          <label style={styles.label}>Car Image URL (Direct Link)</label>
          <input style={styles.input} placeholder="https://..." onChange={e => setForm({...form, image: e.target.value})} />
          <button style={styles.btn} onClick={saveCar}>Save Vehicle</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2 style={{...styles.header, marginBottom: 0}}>Driver Console</h2>
        <button onClick={logout} style={{ ...styles.btnSec, width: "auto", padding: "8px 12px" }}>Logout</button>
      </div>

      {/* Status Toggle */}
      <div style={styles.card}>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
          <div>
            <h3 style={{margin: 0}}>You are currently</h3>
            <span style={{color: online ? theme.primary : theme.subText, fontWeight: "bold", fontSize: "18px"}}>
              {online ? "ONLINE & VISIBLE" : "OFFLINE"}
            </span>
          </div>
          <button 
            style={{...styles.btn, width: "auto", backgroundColor: online ? theme.danger : theme.primary, color: "white"}} 
            onClick={toggleOnline}
          >
            {online ? "GO OFFLINE" : "GO ONLINE"}
          </button>
        </div>
      </div>

      {/* Incoming Request */}
      {request ? (
        <div style={{ ...styles.card, border: `2px solid ${theme.primary}` }}>
          <h2 style={{color: theme.primary, textAlign: "center", marginTop: 0}}>
             {request.status === 'pending' ? '🔔 NEW RIDE REQUEST' : '✅ CURRENT RIDE'}
          </h2>
          <div style={{backgroundColor: "#333", padding: "10px", borderRadius: "8px", marginBottom: "10px"}}>
             <p style={{margin: "5px 0"}}><strong>Passenger:</strong> {request.userName}</p>
             <p style={{margin: "5px 0"}}><strong>Pickup:</strong> {request.pickup}</p>
             <p style={{margin: "5px 0"}}><strong>Drop:</strong> {request.drop}</p>
          </div>
          
          {request.status === 'pending' && (
            <div style={{display: "flex", gap: "10px"}}>
              <button style={styles.btn} onClick={() => handleRide('accepted')}>ACCEPT RIDE</button>
              <button style={styles.btnDanger} onClick={() => handleRide('reject')}>REJECT</button>
            </div>
          )}
          
          {request.status === 'accepted' && (
             <button style={styles.btn} onClick={() => handleRide('completed')}>COMPLETE RIDE</button>
          )}
        </div>
      ) : (
         online && <p style={{textAlign: "center", color: theme.subText, marginTop: "40px"}}><i className="fas fa-spinner fa-spin"/> Waiting for ride requests...</p>
      )}
    </div>
  );
};
