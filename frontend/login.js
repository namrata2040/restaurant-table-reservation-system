document.getElementById("loginForm").addEventListener("submit", function(event){


    // Prevent page refresh

    event.preventDefault();



    let email = document.getElementById("email").value;

    let password = document.getElementById("password").value;



    // Empty field check

    if(email === "" || password === "")
    {
        alert("Please enter email and password");
        return;
    }



    // Get signup data from localStorage

    let savedUser = JSON.parse(localStorage.getItem("userData"));



    // Check if user exists

    if(savedUser === null)
    {
        alert("No account found. Please sign up first.");
        window.location.href = "signup.html";
        return;
    }



    // Verify login details

    if(email === savedUser.email && password === savedUser.password)
    {

        alert("Login successful!");


        // Store login status

        localStorage.setItem("isLoggedIn", "true");



        // Redirect to dashboard

        window.location.href = "dashboard.html";

    }

    else
    {

        alert("Invalid email or password");

    }



});