document.getElementById("signupBtn").addEventListener("click", function () {
    window.location.href = "signup.html";
});


document.getElementById("loginBtn").addEventListener("click", function () {
    window.location.href = "login.html";
});
let diningTab = document.getElementById("diningTab");
let eventTab = document.getElementById("eventTab");


diningTab.addEventListener("click", function () {

    diningTab.classList.add("active");
    eventTab.classList.remove("active");

    console.log("Fine Dining Selected");

});


eventTab.addEventListener("click", function () {

    eventTab.classList.add("active");
    diningTab.classList.remove("active");

    console.log("Private Events Selected");

});

let dateInput = document.getElementById("date");

let today = new Date().toISOString().split("T")[0];

dateInput.setAttribute("min", today);

let searchBtn = document.getElementById("searchBtn");


searchBtn.addEventListener("click", function () {


    let location = document.getElementById("location").value;

    let meal = document.getElementById("items").value;

    let date = document.getElementById("date").value;

    let guests = document.getElementById("guests").value;


    if(location === "" || meal === "" || date === "" || guests === "")
    {

        alert("Please fill all reservation details.");

        return;

    }


    let reservation = {

        location : location,

        meal : meal,

        date : date,

        guests : guests

    };
    localStorage.setItem(
        "reservationDetails",
        JSON.stringify(reservation)
    );



    alert(
        "Table found!\n\n" +
        "Location: " + location +
        "\nMeal: " + meal +
        "\nDate: " + date +
        "\nGuests: " + guests
    );

});
let navLinks = document.querySelectorAll("nav ul li a");


navLinks.forEach(function(link){

    link.addEventListener("click", function(){

        navLinks.forEach(function(item){

            item.classList.remove("active");

        });


        this.classList.add("active");

    });

});