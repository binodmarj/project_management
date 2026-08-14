//Import the mysql2 library to allow Node.js to communicate with your MySQL database
const mysql = require('mysql2');
console.log('Database:', process.env.DB_NAME);
//create connection between Node and Mysql
const connection = mysql.createConnection({
    //Sets the database host eg. localhost
    host: process.env.DB_HOST,
    //Sets MySQL username to authenticate
    user: process.env.DB_USER,
    //Sets the user password read securely from .env
    password: process.env.DB_PASSWORD,
    //Sets the specific database to use
    database: process.env.DB_NAME
});

// Calling connect() method on connection object to establish a connection to the database
connection.connect((err) => {
    //if connection fails
    if (err) {
        console.log("MySQL connection failed:", err);
        return;
    }
    //On successful connection, logs success message
    console.log("Connected to MySQL database");

});

//exporting connection object so that other file can use
module.exports = connection;