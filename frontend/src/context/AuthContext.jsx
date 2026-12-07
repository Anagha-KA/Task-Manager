import {createContext,useContext,useEffect,useState} from "react";
import api from "../api/client";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading,setLoading] = useState(true);
    useEffect(() =>{
        async function restoreSession() {
            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }
            try {
                const {data} = await api.get("/auth/me");
                setUser(data.user);
            }
            catch{
                localStorage.removeItem("token");
                setUser(null);
            }
            finally{
                setLoading(false);
            }
        }
        restoreSession();

        function handleLogout() {
            setUser(null);
        }

        window.addEventListener("auth:logout", handleLogout);
        return () => window.removeEventListener("auth:logout", handleLogout);
    }, []);

    async function login(email, password) {
        const { data } = await api.post("/auth/login", { email, password });
        localStorage.setItem("token", data.token);
        setUser(data.user);
    }

    async function register(name, email, password) {
        const { data } = await api.post("/auth/register", {
            name,
            email,
            password,
    });
    localStorage.setItem("token", data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

