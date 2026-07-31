document.getElementById("signupForm").addEventListener("submit", function(event){

    event.preventDefault();


    let name = document.getElementById("name").value;
    let email = document.getElementById("email").value;
    let phone = document.getElementById("phone").value;
    let password = document.getElementById("password").value;
    let confirmPassword = document.getElementById("confirmPassword").value;

    if(name === "" || email === "" || phone === "" || password === "" || confirmPassword === "")
    {
        alert("Please fill all fields");
        return;
    }

    if(password !== confirmPassword)
    {
        alert("Passwords do not match");
        return;
    }

    let user = {

        name: name,
        email: email,
        phone: phone,
        password: password

    };


    localStorage.setItem(
        "userData",
        JSON.stringify(user)
    );



    alert("Account created successfully!");

    window.location.href = "login.html";


});