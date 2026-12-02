console.log('Start');
setTimeout(() => {
    console.log("Hello");
}, 5000)

setTimeout(() => {
    console.log("Hello2");
}, 0)

//promise is the priority
Promise.resolve().then(() => {
    console.log("Calling Promise");
})
/*setInterval(()=>{
   console.log("Hey");
},10000)*/



console.log('End');

//pushed to callstack ->pop()
// microtask queue is promise
//Macrotask queue is setTimeout, callback,setInterval
//pushed to callstack ->pop()

//callstack ->Microtask ->Macrotask

const os = require('os')
//console.log(os);
console.log(os.freemem());
console.log(os.hostname());
console.log(os.arch());
console.log(os.platform());

const fs = require('fs');
fs.writeFile('Data.txt', 'Node js Content', (err) => {
    if (err) throw err;
    console.log("File is Created!!");

    fs.appendFile('Data.txt', "\n Adding Express js", (err) => {
        if (err) throw err;
        console.log("Data Updated");

        fs.readFile('Data.txt', 'utf-8', (err, data) => {
            //if (err) throw err;
            //console.log(data);

            fs.unlink('Data.txt', () => {
                console.log("File Deleted!!!");
            });
        });
    });
});

const http = require('http');
const PORT = 3000;
const server = http.createServer((req, res) => {
    console.log(req.url);
    if (req.url === '/home') {
        fs.readFile('home.html', (err, data) => {
            if (err) { res.writeHead(500); res.end("Error loading page"); return; }
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
        });
    }
    else if (req.url === '/about') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end("Welcome to Node js server about page");
    }
    else if (req.url === '/products') {
        const products = [
            { id: 1, name: "Product 1", price: 100 },
            { id: 2, name: "Product 2", price: 200 },
            { id: 3, name: "Product 3", price: 300 },
        ]
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(products));
    }
    else if (req.url === '/contact') {
        fs.readFile('contact.html', (err, data) => {
            if (err) { res.writeHead(500); res.end("Error loading page"); return; }
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
        });
    }
    else if (req.url === '/services') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end("Welcome to Node js server services page");
    }
    else {
        res.writeHead(404);
        res.end("Page not found");
    }

})

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
})

const express = require('express')
const app = express();
const EXPRESS_PORT = 3001;
app.get('/home', (req, res) => {
    res.status(200).send("Welcome to Node js server home page");
});
app.get('/about', (req, res) => {
    res.status(200).send("Welcome to Node js server about page");
});
app.get('/products', (req, res) => {
    const products = [
        { id: 1, name: "Product 1", price: 100 },
        { id: 2, name: "Product 2", price: 200 },
        { id: 3, name: "Product 3", price: 300 },
    ]
    res.status(200).json(products);
});
app.use((req, res) => {
    res.status(404).send("Page not found");
});
app.listen(EXPRESS_PORT, () => {
    console.log(`Express Server running on http://localhost:${EXPRESS_PORT}`);
})