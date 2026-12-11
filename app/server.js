const http = require("http");

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {

    res.writeHead(200, {
        "Content-Type": "text/html"
    });

    res.end(`
        <html>
            <head>
                <title>Jenkins CI/CD</title>
            </head>
            <body>
                <h1>Welcome to Jenkins CI/CD Pipeline!</h1>
                <h2>Application deployed successfully using Docker.</h2>
                <p>DevOps Internship - Task 2</p>
            </body>
        </html>
    `);

});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Application running on port ${PORT}`);
});