import React, { createContext ,useReducer,useContext} from "react";
import { useEffect } from "react";


export const AuthContext = createContext();

  
  const initialState = {
    user: null,
    isAuthenticated: false,
    loading:true
  };
  const authReducer = (state, action) => {
    switch (action.type) {
      case "LOGIN":
        return {
          user: action.payload,
          isAuthenticated: true,
          loading:false
        };

      case "LOGOUT":
        return {
          user:null,
          isAuthenticated:false,
          loading:false
        }
      
        default:
        return state;
    }


  };
 export const AuthProvider = ({children})=>{
  const [state,dispatch] = useReducer(authReducer,initialState);

  useEffect(()=>{
    async function checkAuth(){
      try{

        const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/me`,
         { 
          method:"GET",
          credentials:"include"
        })

        if(!response.ok){
        dispatch({type:"LOGOUT"})
        
        return
        }
        const data = await response.json()

        dispatch({
          type:"LOGIN",
          payload:data.user
        })
        
      }
      catch(error){
        console.log("Authentication failed",error)
        dispatch({type:"LOGOUT"})
      }
    }

    checkAuth()
  },[])
  return(
    <AuthContext.Provider value={{...state,dispatch}}>
      {children}
    </AuthContext.Provider>
  );
 }
 export const useAuth = () => useContext(AuthContext)
export default AuthContext;
