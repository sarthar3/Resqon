import { useState } from "react"
import { login } from "../../api"

export default function Login() {

  const [phone,setPhone] = useState("")
  const [password,setPassword] = useState("")
  const [error,setError] = useState("")

  const handleSubmit = async (e) => {

    e.preventDefault()
    setError("")

    try{

      const data = await login({
        phone,
        password
      })

      console.log("LOGIN RESPONSE:",data)

      if(data && data.access_token){

        // save user
        localStorage.setItem("resqon_user",JSON.stringify(data.user))

        // redirect by role
        if(data.user.role === "citizen"){

          window.location.href = "/sos"

        }else{

          window.location.href = "/dashboard"

        }

      }else{

        setError("Login failed")

      }

    }catch(err){

      console.error(err)
      setError("Login failed")

    }

  }

  return(

    <div style={{
      minHeight:"100vh",
      display:"flex",
      justifyContent:"center",
      alignItems:"center",
      background:"#f3f4f6"
    }}>

      <div style={{
        background:"white",
        padding:"30px",
        width:"350px",
        borderRadius:"8px"
      }}>

        <h2>Login</h2>

        {error && (
          <div style={{
            background:"#fee2e2",
            color:"#b91c1c",
            padding:"8px",
            marginBottom:"10px"
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Phone</label>

          <input
            value={phone}
            onChange={(e)=>setPhone(e.target.value)}
            required
            style={{width:"100%",marginBottom:"10px"}}
          />

          <label>Password</label>

          <input
            type="password"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            required
            style={{width:"100%",marginBottom:"20px"}}
          />

          <button
            type="submit"
            style={{
              width:"100%",
              padding:"10px",
              background:"#2563eb",
              color:"white",
              border:"none"
            }}
          >
            Login
          </button>

        </form>

      </div>

    </div>

  )

}