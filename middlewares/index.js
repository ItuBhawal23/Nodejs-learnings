const myLogger = (req, res, next) => {
  console.log("Hello from myLogger middleware");
  req.requestTime = new Date();
  next();
};

module.exports = {
  myLogger,
};