const fs = require("fs");
const path = require("path");
const express = require("express");
const app = require("../server");

const publicPath = path.resolve(__dirname, "../../public");
if (fs.existsSync(publicPath)) {
  app.use(express.static(publicPath));
  app.get("*", (_req, res) => res.sendFile(path.join(publicPath, "index.html")));
}

const port = Number(process.env.PORT || 3001);
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
