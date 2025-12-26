const express = require("express");
const path = require("node:path");
const fs = require("node:fs");


const usersPath = path.resolve("./users.json");
const readable = fs.readFileSync(usersPath, { encoding: "utf-8" })

const port = 3000;
const users = JSON.parse(readable)

const app = express();

app.use(express.json());



app.post("/user", (req, res, next) => {

    const { email } = req.body

    const user = users.find((value) => {
        return value.email == email;
    })

    if (user) {
        return res.status(404).json({ message: "This Email already is exist " });
    }

    users.push(req.body);
    fs.writeFileSync(usersPath, JSON.stringify(users))
    return res.status(201).json({ message: "User added Successfully" });
})
 

app.patch("/update/:id", (req, res) => {
    const { id } = req.params;
    const { name, email, age } = req.body;

    const userIndex = users.findIndex(user => user.id == id);

    if (userIndex === -1) {
        return res.status(404).json({ message: "User not found" });
    }

    let updatedFields = [];

    if (name) {
        users[userIndex].name = name;
        updatedFields.push("name");
    }

    if (email) {
        users[userIndex].email = email;
        updatedFields.push("email");
    }

    if (age) {
        users[userIndex].age = age;
        updatedFields.push("age");
    }

    if (updatedFields.length === 0) {
        return res.status(400).json({ message: "No data provided to update" });
    }

    fs.writeFileSync(usersPath, JSON.stringify(users));

    return res.status(200).json({
        message: `Updated: ${updatedFields.join(", ")}`
    });
});


app.delete("/delete{/:id}", (req, res, next) => {
    const { id } = req.params
    const userIndex = users.findIndex(user => user.id == id);
    if (userIndex == -1) {
        return res.status(404).json({ message: "User not found" });
    }
    users.splice(userIndex, 1)
    fs.writeFileSync(usersPath, JSON.stringify(users))
    return res.status(200).json({ message: "Deleted", params: req.params });
})

app.get("/user/getByName" ,(req,res,next)=>{
    const{name}=req.query
    const userIndex = users.findIndex((value)=>{
        return value.name == name
    })
     if (userIndex === -1) {
        return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({message:users[userIndex]})
})

app.get("/getAllUsers" ,(req,res,next)=>{
    console.log(users);
    return res.status(200).json({users:users})

})

app.get("/user/filter" ,(req,res,next)=>{
    const{age}=req.query
    const usersData = users.filter((value)=>{
        return value.age >=age;
    })
     if (usersData === -1) {
        return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({message:usersData})
})

app.get("/user/:id" ,(req,res,next)=>{
    const{id}=req.params
    const user = users.find((value)=>{
        return value.id == id
    })
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({message:user })
})

app.all("{/*anyUrl}", (req, res, next) => {
    return res.status(404).json({ message: "Invalid URL or METHOD" });

})

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);

})