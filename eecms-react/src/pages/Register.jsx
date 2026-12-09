import { useNavigate } from "react-router-dom";
import "../App.css";
import { useState } from "react";
import { getRegistered } from "../api/authApi";


function Register(){


    const navigate = useNavigate();

    const [firstName, setFirstName] = useState("");
    const [middleName, setMiddleName] = useState("");
    const [lastName, setLastName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [department, setDepartment] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false)

    const handleRegister = async (e) =>{
        e.preventDefault();

        setError("");
        setLoading(true);
        
        try{
            await getRegistered(firstName, middleName,lastName,
                                username, password, department);
            
            console.log("User " + username + " registered!");
            navigate("/");
        }
        catch (err) {
            console.error("Login error:", err);

    if (err.response) {
        // Server responded with an HTTP error
        console.log("Status:", err.response.status);
        console.log("Response:", err.response.data);

        setError(
            `Server error: ${err.response.status} - ${
                typeof err.response.data === "string"
                    ? err.response.data
                    : JSON.stringify(err.response.data)
            }`
        );
    } else if (err.request) {
        // Request was sent, but no response was received
        console.log("No response received:", err.request);
        setError("Could not reach the server. Check the browser console.");
    } else {
        // Something went wrong while preparing the request
        console.log("Request setup error:", err.message);
        setError(err.message);
    }
        }
        finally {

            setLoading(false);

        }
    };


    return(
<main className="max-w-4xl mx-auto px-4 py-10">

    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-10">

        {/* <!-- FORM HEADER --> */}
        <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
                Register
            </h1>

            <p className="text-sm text-gray-500 mt-2">
                Add your essential information.
            </p>
        </div>


        {/* <!-- FORM --> */}
        <form onSubmit={handleRegister} className="space-y-8">

            {/* <input type="hidden"/> */}
            

            {/* <!-- PERSONAL INFORMATION --> */}
            <section>

                <h2 className="text-sm font-semibold uppercase tracking-wider text-[#2da2b8] mb-5">
                    Personal Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    {/* <!-- NAME --> */}
                    <div className="sm:col-span-2">
                        <label htmlFor="firstName"
                               className="block text-sm font-medium mb-2">
                            First Name
                        </label>

                        <input type="text"
                               value={firstName}
                               onChange={(e) => setFirstName(e.target.value)}
                               id="name"
                               placeholder="Enter First name"
                               required
                               className="form-input"/>
                    </div>
                    <div className="sm:col-span-2">
                        <label htmlFor="name"
                               className="block text-sm font-medium mb-2">
                            Middle Name
                        </label>

                        <input type="text"
                               value={middleName}
                               onChange={(e) => setMiddleName(e.target.value)}
                               id="name"
                               placeholder="Enter middle name"
                               required
                               className="form-input"/>
                    </div>
                    <div className="sm:col-span-2">
                        <label htmlFor="name"
                               className="block text-sm font-medium mb-2">
                            Last Name
                        </label>

                        <input type="text"
                               value={lastName}
                               onChange={(e) => setLastName(e.target.value)}                        
                               id="name"
                               placeholder="Enter last name"
                               required
                               className="form-input"/>
                    </div>


                    {/* <!-- USERNAME --> */}
                    <div className="sm:col-span-1">
                        <label htmlFor="username"
                               className="block text-sm font-medium mb-2">
                            Username
                        </label>

                        <input type="text"
                               value={username}
                               onChange={(e) => setUsername(e.target.value)}
                               id="username"
                               placeholder="Enter username"
                               required
                               className="form-input"/>
                    </div>

                    {/* <!-- PASSWORD --> */}
                    <div>
                        <label htmlFor="password"
                               className="block text-sm font-medium mb-2">
                            Password
                        </label>

                        <input type="password"
                               value={password}
                               onChange={(e) => setPassword(e.target.value)}
                               id="profession"
                               placeholder="Enter password"
                               className="form-input"/>
                    </div>
                    <div>
                        <label
                               className="block text-sm font-medium mb-2">
                            Department
                        </label>
                        <input type="text"
                              value={department}
                              onChange={(e) => setDepartment(e.target.value)}
                               id="name"
                               placeholder="Enter Your Department"
                               required
                               className="form-input"/>
                    </div>


                    {/* <!-- Re-enter Password --> */}
                    <div>
                        {/* <label
                               className="block text-sm font-medium mb-2">
                            
                        </label> */}
                        {/* <input type="password"
                               id="profession"
                               placeholder="Re-enter your password"
                               className="form-input"/> */}
                    </div>

                </div>

            </section>
            {error && ( <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}
            
            <div className="border-t border-gray-100"></div>


            {/* <!-- SUBMIT BUTTON --> */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">

                <a href="/"
                   className="px-6 py-3 text-center rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition">
                    Cancel
                </a>

                <button type="submit"
                        disabled={loading}
                        className="px-8 py-3 rounded-lg bg-[#2da2b8] text-white font-medium hover:bg-[#238da1] transition shadow-sm">
                     {loading ? "Saving..." : "Save Person"}
                </button>

            </div>
        
        </form>

    </div>

</main>

    )
}

export default Register;